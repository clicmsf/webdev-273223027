function localDateTime(value) {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 19);
}

function posterData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(new Error('Could not read the selected poster.'));
    reader.readAsDataURL(file);
  });
}

export function createEventEditor({ request, load }) {
  const form = document.querySelector('#event-form');
  const heading = document.querySelector('#editor-title');
  const submit = document.querySelector('#save-event');
  const cancel = document.querySelector('#cancel-edit');
  const status = document.querySelector('#editor-message');
  const title = document.querySelector('#draft-title');
  const date = document.querySelector('#draft-date');
  const location = document.querySelector('#draft-location');
  const capacity = document.querySelector('#draft-capacity');
  const posterForm = document.querySelector('#poster-form');
  const posterStatus = document.querySelector('#poster-message');
  const posterButton = posterForm.querySelector('button');
  let editing = null;
  let draftVersion = 0;

  function reset() {
    editing = null;
    draftVersion += 1;
    form.reset();
    posterForm.reset();
    posterStatus.textContent = '';
    heading.textContent = 'Publish an event';
    submit.textContent = 'Publish event';
    cancel.hidden = true;
  }

  cancel.addEventListener('click', () => {
    reset();
    status.textContent = 'Editing cancelled.';
    title.focus();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = editing;
    submit.disabled = true;
    cancel.disabled = true;
    status.textContent = 'Saving event...';
    try {
      await request(id ? `/api/events/${id}` : '/api/events', {
        method: id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.value,
          date: new Date(date.value).toISOString(),
          location: location.value,
          capacity: capacity.valueAsNumber,
        }),
      });
      reset();
      status.textContent = id ? 'Event updated.' : 'Event published.';
      await load(status.textContent);
    } catch (error) {
      status.textContent = error.message;
    } finally {
      submit.disabled = false;
      cancel.disabled = false;
    }
  });

  posterForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const file = document.querySelector('#poster-image').files[0];
    if (!file || file.size > 2 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      posterStatus.textContent = 'Choose a PNG, JPEG or WebP image up to 2 MB.';
      return;
    }
    const version = draftVersion;
    posterButton.disabled = true;
    posterStatus.textContent = 'Reading poster...';
    try {
      const result = await request('/api/poster-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: await posterData(file), mimeType: file.type }),
      });
      if (version !== draftVersion) return;
      posterStatus.textContent = result.message;
      if (result.suggestion) {
        const suggestion = result.suggestion;
        if (suggestion.title) title.value = suggestion.title;
        if (suggestion.date) date.value = localDateTime(suggestion.date);
        if (suggestion.location) location.value = suggestion.location;
        if (suggestion.capacity !== undefined) capacity.value = suggestion.capacity;
      }
    } catch {
      if (version === draftVersion) posterStatus.textContent = 'Could not read the poster. Enter event details manually.';
    } finally {
      posterButton.disabled = false;
    }
  });

  function addControls(article, event) {
    function control(label, action) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary';
      button.textContent = label;
      button.setAttribute('aria-label', `${label}: ${event.title}`);
      button.addEventListener('click', async () => {
        button.disabled = true;
        try { await action(); }
        finally { button.disabled = false; }
      });
      article.append(button);
    }
    control('Edit event', () => {
      if (submit.disabled) return;
      reset();
      editing = event.id;
      heading.textContent = 'Edit event';
      submit.textContent = 'Save changes';
      cancel.hidden = false;
      title.value = event.title;
      date.value = localDateTime(event.date);
      location.value = event.location;
      capacity.value = event.capacity;
      status.textContent = '';
      title.focus();
    });
    const roster = document.createElement('p');
    roster.setAttribute('role', 'status');
    control('View attendees', async () => {
      roster.textContent = 'Loading attendees...';
      try {
        const { attendees } = await request(`/api/events/${event.id}/attendees`);
        roster.textContent = attendees.length ? attendees.map(({ email }) => email).join(', ') : 'Nobody has reserved a place yet.';
      } catch {
        roster.textContent = 'Could not load attendees. Try again.';
      }
    });
    article.append(roster);
    control('Delete event', async () => {
      if (!window.confirm(`Delete “${event.title}” and its reservations?`)) return;
      status.textContent = 'Deleting event...';
      try {
        await request(`/api/events/${event.id}`, { method: 'DELETE' });
        if (editing === event.id) reset();
        status.textContent = 'Event deleted.';
        await load(status.textContent);
        document.querySelector('#retry').focus();
      } catch (error) {
        status.textContent = error.message;
      }
    });
  }

  return { addControls };
}

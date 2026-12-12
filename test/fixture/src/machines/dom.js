// What the examples import with `use`: ordinary functions, each called
// with the machine's context and the event. A view sends the DOM event as
// the Lucy event's data, so these read what they need from event.data.

export const inputValue = (context, event) => event.data.target.value;

export const preventDefault = (context, event) => {
  event.data.preventDefault();
};

export const formTitle = (context, event) => new FormData(event.data.target).get('title');

export const isChecked = (context, event) => event.data.target.checked;

export const clearForm = (context, event) => {
  event.data.target.reset();
};

// Saves after a second. A note with "fail" in it fails, to show the
// failed state.
export const save = context => new Promise((resolve, reject) => {
  setTimeout(() => (/fail/i.test(context.note ?? '') ? reject(new Error('failed')) : resolve()), 1000);
});

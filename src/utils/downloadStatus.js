const initialState = {
  active: false,
  done: false,
  percent: 0,
  status: '',
  error: '',
};

let currentState = initialState;
const listeners = new Set();

export function getDownloadStatus() {
  return currentState;
}

export function setDownloadStatus(patch) {
  currentState = { ...currentState, ...patch };
  listeners.forEach((listener) => listener(currentState));
}

export function subscribeDownloadStatus(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
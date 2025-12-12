import * as Storage from '../utils/storage';

export function useStorage() {
  return {
    saveUser: Storage.saveUser,
    getUser: Storage.getUser,
    getAllUsers: Storage.getAllUsers,
    saveEvent: Storage.saveEvent,
    getAllEvents: Storage.getAllEvents,
    deleteEvent: Storage.deleteEvent,
    setSessionToken: Storage.setSessionToken,
    getSessionToken: Storage.getSessionToken,
    clearSessionToken: Storage.clearSessionToken,
    clearAllData: Storage.clearAllData,
  };
}

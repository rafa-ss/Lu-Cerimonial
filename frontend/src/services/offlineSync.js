import api from './api';

const QUEUE_KEY = 'lu_cerimonial_offline_queue';

// Save an action to the offline queue
export const queueOfflineAction = (action) => {
  const queue = getOfflineQueue();
  // Check if there is already a pending check-in action for this specific guest to prevent duplicate queue items
  if (action.type === 'checkin') {
    const existingIdx = queue.findIndex(item => item.type === 'checkin' && item.guestId === action.guestId);
    if (existingIdx !== -1) {
      // Overwrite with the latest status
      queue[existingIdx].checkedIn = action.checkedIn;
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
      return;
    }
  }

  queue.push({
    ...action,
    id: action.id || Math.random().toString(36).substring(7),
    timestamp: new Date().getTime()
  });
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  console.log(`[Offline Sync] Ação adicionada à fila:`, action);
};

// Get all pending actions in queue
export const getOfflineQueue = () => {
  const stored = localStorage.getItem(QUEUE_KEY);
  return stored ? JSON.parse(stored) : [];
};

// Clear a specific action from the queue by temp ID
export const dequeueAction = (actionId) => {
  const queue = getOfflineQueue();
  const filtered = queue.filter(item => item.id !== actionId);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(filtered));
};

// Clear the entire queue
export const clearOfflineQueue = () => {
  localStorage.removeItem(QUEUE_KEY);
};

// Sync the queue back to the backend database
export const synchronizeOfflineQueue = async (onProgress) => {
  const queue = getOfflineQueue();
  if (queue.length === 0) return { success: true, count: 0 };

  console.log(`[Offline Sync] Sincronizando ${queue.length} ações offline pendentes...`);
  
  let successCount = 0;
  const errors = [];

  for (const action of queue) {
    try {
      if (action.type === 'checkin') {
        await api.patch(`/guests/${action.guestId}/checkin`, { checkedIn: action.checkedIn });
      } else if (action.type === 'create-guest') {
        await api.post(`/events/${action.eventId}/guests`, action.guestData);
      }
      
      // Successfully processed: remove from queue
      dequeueAction(action.id);
      successCount++;
      if (onProgress) onProgress({ success: true, action });
    } catch (error) {
      console.error(`[Offline Sync] Erro ao sincronizar ação:`, error);
      errors.push(error.response?.data?.message || error.message);
      if (onProgress) onProgress({ success: false, action, error });
    }
  }

  return {
    success: errors.length === 0,
    count: successCount,
    errors
  };
};

import { useSyncExternalStore } from 'react';
import type { InventoryItem, RestockRequest } from '@/types/inventory';

type State = { items: InventoryItem[]; requests: RestockRequest[] };

// Data shared by the inventory and dashboard pages
let state: State = { items: [], requests: [] };
let seeded = false;
const listeners = new Set<() => void>();

// Replace the data and update every page using it
function setState(next: State) {
    state = next;
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
}

function getSnapshot() {
    return state;
}

// Fill the store once with items sent by the server
function seed(items: InventoryItem[]) {
    if (!seeded && items.length > 0) {
        seeded = true;
        state = { ...state, items };
    }
}

// Add an item at the top of the list
function addItem(item: InventoryItem) {
    setState({ ...state, items: [item, ...state.items] });
}

// Delete items by id
function deleteItems(ids: InventoryItem['id'][]) {
    const remove = new Set(ids);

    setState({ ...state, items: state.items.filter((i) => !remove.has(i.id)) });
}

// Turn low-stock alerts on or off for one item
function toggleItemNotify(id: InventoryItem['id']) {
    setState({
        ...state,
        items: state.items.map((i) =>
            i.id === id ? { ...i, notify: i.notify === false } : i,
        ),
    });
}

// Save a restock request
function addRequest(request: RestockRequest) {
    setState({ ...state, requests: [request, ...state.requests] });
}

// BACKEND HOOK: replace this store with the items and requests sent by the server
export function useInventoryStore(initialItems: InventoryItem[] = []) {
    seed(initialItems);

    const { items, requests } = useSyncExternalStore(
        subscribe,
        getSnapshot,
        getSnapshot,
    );

    return { items, requests, addItem, deleteItems, toggleItemNotify, addRequest };
}

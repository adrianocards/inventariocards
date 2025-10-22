'use client';

type Listener<T> = (event: T) => void;

class EventEmitter<T> {
  private listeners: Map<string, Listener<T>[]> = new Map();

  on(event: string, listener: Listener<T>): void {
    const eventListeners = this.listeners.get(event) || [];
    this.listeners.set(event, [...eventListeners, listener]);
  }

  off(event: string, listener: Listener<T>): void {
    const eventListeners = this.listeners.get(event) || [];
    this.listeners.set(
      event,
      eventListeners.filter((l) => l !== listener)
    );
  }

  emit(event: string, data: T): void {
    const eventListeners = this.listeners.get(event) || [];
    eventListeners.forEach((listener) => listener(data));
  }
}

export const errorEmitter = new EventEmitter<any>();

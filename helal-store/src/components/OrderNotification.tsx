'use client';

import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Order } from '@/types/order';

interface OrderNotificationProps {
  order: Order;
}

export function OrderNotification({ order }: OrderNotificationProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center">
        <span className="text-xl">🛒</span>
      </div>
      <div className="flex-1">
        <p className="font-bold text-gray-900">New Order Received!</p>
        <p className="text-sm text-gray-700">
          <span className="font-semibold">{order.customer_name}</span>
        </p>
        <p className="text-sm text-gray-600">
          Order #{order.order_number}
        </p>
        <p className="text-lg font-bold text-green-600 mt-1">
          ${order.total_price.toFixed(2)}
        </p>
      </div>
    </div>
  );
}

/**
 * Hook to play notification sound
 */
export function useNotificationSound() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio element with a professional notification sound
    // Using a data URI for a clean chime sound
    const audio = new Audio();
    
    // Professional notification chime (440Hz + 554Hz for 200ms)
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator1 = audioContext.createOscillator();
    const oscillator2 = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator1.connect(gainNode);
    oscillator2.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator1.frequency.value = 440; // A4
    oscillator2.frequency.value = 554; // C#5
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    audioRef.current = audio;

    return () => {
      if (audioContext.state !== 'closed') {
        audioContext.close();
      }
    };
  }, []);

  const playSound = () => {
    try {
      // Create a new audio context for each play
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator1 = audioContext.createOscillator();
      const oscillator2 = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator1.connect(gainNode);
      oscillator2.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Two-tone chime
      oscillator1.frequency.value = 523.25; // C5
      oscillator2.frequency.value = 659.25; // E5
      oscillator1.type = 'sine';
      oscillator2.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
      
      oscillator1.start(audioContext.currentTime);
      oscillator2.start(audioContext.currentTime);
      oscillator1.stop(audioContext.currentTime + 0.4);
      oscillator2.stop(audioContext.currentTime + 0.4);
      
      // Clean up
      setTimeout(() => {
        audioContext.close();
      }, 500);
    } catch (error) {
      console.error('Failed to play notification sound:', error);
    }
  };

  return playSound;
}

/**
 * Show order notification with sound
 */
export function showOrderNotification(order: Order, playSound: () => void) {
  // Play sound
  playSound();
  
  // Show toast notification
  toast.custom(
    (t) => (
      <div
        className={`${
          t.visible ? 'animate-enter' : 'animate-leave'
        } max-w-md w-full bg-white shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}
      >
        <div className="flex-1 w-0 p-4">
          <OrderNotification order={order} />
        </div>
        <div className="flex border-l border-gray-200">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-gray-600 hover:text-gray-500 focus:outline-none"
          >
            Close
          </button>
        </div>
      </div>
    ),
    {
      duration: 10000, // 10 seconds
      position: 'top-right',
    }
  );
}

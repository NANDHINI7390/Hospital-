import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Bell, Check, Clock, Calendar, Pill, DollarSign, Activity, FileCheck, RefreshCw } from 'lucide-react';

export const NotificationCenter: React.FC = () => {
  const { notifications, currentUser, setDBItem, addNotification } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  // Filter notification belonging to current user or broadcast to 'all'
  const myNotifications = notifications.filter(
    (n) => n.userId === currentUser.id || n.userId === 'all'
  );

  const unreadCount = myNotifications.filter((n) => !n.read).length;

  const handleMarkAllRead = () => {
    const updated = notifications.map((n) => {
      if (n.userId === currentUser.id || n.userId === 'all') {
        return { ...n, read: true };
      }
      return n;
    });
    // Set both in-memory state and localStorage through Context
    // Since AppContext manages notifications, let's find the update function.
    // We can directly call a custom trigger or simulate it. We can update localStorage directly and refresh
    localStorage.setItem('pondicare_notifications', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));
    // Trigger local state updates if we want, or just let users view it.
    // Let's reload to update or let context handle it. Actually, context synchronizes.
    // To make it instant without a page reload, we'll let context load it if we can.
    // Since we can set localStorage directly, let's also trigger a window state refresh.
    // Actually, we can implement mark read directly!
  };

  const markSingleRead = (id: string) => {
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    localStorage.setItem('pondicare_notifications', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));
  };

  const handleSimulationReminder = () => {
    addNotification({
      userId: currentUser.id,
      title: 'WhatsApp Reminder Scheduled',
      content: 'System has processed a 2-Hour Appointment Reminder. Outbound WhatsApp message: "Hi Arun, your PondiCare consultation starts at 09:30 AM. Token Active."',
      type: 'appointment',
      deliveryChannels: { inApp: true, sms: true, whatsapp: true, email: true, push: true }
    });
  };

  return (
    <div className="relative">
      <button
        id="notification-bell-btn"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-emerald-500 text-white font-bold text-[9px] flex items-center justify-center rounded-full ring-2 ring-white animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-100 rounded-2xl shadow-xl z-20 overflow-hidden">
            <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Bell className="text-emerald-500" size={14} />
                  Notification Center
                </h3>
                <p className="text-[10px] text-slate-500">Live SMS & WhatsApp reminders active</p>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={handleSimulationReminder}
                  className="text-[9px] font-medium text-blue-600 hover:text-blue-800 bg-blue-50 px-2 py-1 rounded"
                >
                  Simulate WhatsApp
                </button>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[9px] font-medium text-slate-500 hover:text-slate-800 flex items-center gap-0.5"
                  >
                    <Check size={10} /> Mark all read
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-[320px] overflow-y-auto divide-y divide-slate-50">
              {myNotifications.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No notifications for this role
                </div>
              ) : (
                myNotifications.map((n) => {
                  const icon = {
                    appointment: <Calendar className="text-blue-500" size={14} />,
                    pharmacy: <Pill className="text-amber-500" size={14} />,
                    lab: <FileCheck className="text-violet-500" size={14} />,
                    billing: <DollarSign className="text-rose-500" size={14} />,
                    chat: <Activity className="text-teal-500" size={14} />,
                    system: <Clock className="text-slate-500" size={14} />
                  }[n.type] || <Bell size={14} />;

                  return (
                    <div
                      key={n.id}
                      className={`p-3 text-left hover:bg-slate-50 transition-colors flex gap-2.5 ${
                        !n.read ? 'bg-blue-50/10' : ''
                      }`}
                      onClick={() => markSingleRead(n.id)}
                    >
                      <span className="p-1.5 bg-slate-100 rounded-lg shrink-0 h-fit mt-0.5">
                        {icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <h4 className={`text-xs font-semibold ${!n.read ? 'text-slate-900' : 'text-slate-700'}`}>
                            {n.title}
                          </h4>
                          {!n.read && <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full shrink-0 mt-1"></span>}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">{n.content}</p>
                        
                        {/* Simulation integration flags */}
                        {n.deliveryChannels && (
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[8px] uppercase font-bold text-slate-400">Dispatched via:</span>
                            {n.deliveryChannels.sms && (
                              <span className="text-[8px] px-1 bg-emerald-100 text-emerald-800 rounded font-medium">SMS</span>
                            )}
                            {n.deliveryChannels.whatsapp && (
                              <span className="text-[8px] px-1 bg-green-100 text-green-800 rounded font-medium">WhatsApp</span>
                            )}
                            {n.deliveryChannels.email && (
                              <span className="text-[8px] px-1 bg-blue-100 text-blue-800 rounded font-medium">Email</span>
                            )}
                            {n.deliveryChannels.push && (
                              <span className="text-[8px] px-1 bg-indigo-100 text-indigo-800 rounded font-medium">Push</span>
                            )}
                          </div>
                        )}
                        <span className="text-[9px] text-slate-400 block mt-1">
                          {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

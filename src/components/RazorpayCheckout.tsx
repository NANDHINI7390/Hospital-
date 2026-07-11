import React, { useState, useEffect } from 'react';
import { X, CreditCard, Smartphone, Shield, Lock, Check, QrCode, AlertCircle } from 'lucide-react';

interface RazorpayCheckoutProps {
  amount: number;
  description: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  onSuccess: (paymentId: string) => void;
  onClose: () => void;
}

export const RazorpayCheckout: React.FC<RazorpayCheckoutProps> = ({
  amount,
  description,
  patientName,
  patientEmail,
  patientPhone,
  onSuccess,
  onClose
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbanking' | 'wallet'>('upi');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState(patientName);
  
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-format card number
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    val = val.substring(0, 16);
    const matches = val.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      setCardNumber(parts.join(' '));
    } else {
      setCardNumber(val);
    }
  };

  // Auto-format expiry Date
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 4) val = val.substring(0, 4);
    if (val.length > 2) {
      setExpiry(`${val.substring(0, 2)}/${val.substring(2)}`);
    } else {
      setExpiry(val);
    }
  };

  // Simulate payment processing flow
  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (paymentMethod === 'card') {
      if (cardNumber.length < 19) {
        setErrorMsg('Please enter a valid 16-digit card number.');
        return;
      }
      if (expiry.length < 5) {
        setErrorMsg('Please enter a valid expiry date (MM/YY).');
        return;
      }
      if (cvv.length < 3) {
        setErrorMsg('Please enter a valid 3-digit CVV.');
        return;
      }
      
      setIsProcessing(true);
      setTimeout(() => {
        setIsProcessing(false);
        setOtpSent(true);
      }, 1200);
    } else {
      // UPI / Wallets/ Netbanking auto progress
      setIsProcessing(true);
      setTimeout(() => {
        triggerSuccess();
      }, 1500);
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length < 4) {
      setErrorMsg('Please enter the 4-digit verification code.');
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      triggerSuccess();
    }, 1200);
  };

  const triggerSuccess = () => {
    setIsProcessing(false);
    setIsSuccess(true);
    const payId = `pay_rzp_${Math.random().toString(36).substring(2, 11).toUpperCase()}`;
    
    // Play subtle audio sound for success
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.2); // G5
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
      // audio context fail block
    }

    setTimeout(() => {
      onSuccess(payId);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="razorpay-modal-wrapper">
      <div className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-md w-full border border-slate-100 flex flex-col relative animate-scale-in" id="razorpay-widget">
        
        {/* Header bar styled like authentic Razorpay checkout */}
        <div className="bg-[#1c2438] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-blue-600 text-white rounded-xl font-bold text-sm tracking-widest font-mono">
              RP
            </span>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">PondiCare Network</h3>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[200px]">{description}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Pricing tag */}
        <div className="bg-slate-50 border-b border-slate-100 px-5 py-4 flex justify-between items-center text-xs">
          <span className="text-slate-500 font-medium">Amount to Pay:</span>
          <span className="text-sm font-bold text-slate-800 font-mono">₹{amount.toFixed(2)}</span>
        </div>

        {/* Primary Screen Area */}
        {isSuccess ? (
          <div className="p-8 flex flex-col items-center justify-center text-center space-y-4" id="rzp-success-view">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center animate-bounce">
              <Check size={32} strokeWidth={3} />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-800">Payment Capturing Success!</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-xs leading-normal">
                PondiCare clinical gateway has successfully captured and verified the transaction via Razorpay engine.
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl text-[10px] font-mono text-slate-500 w-full">
              Reference: pay_rzp_secure_gateway
            </div>
          </div>
        ) : otpSent ? (
          <form onSubmit={handleVerifyOtp} className="p-6 space-y-4" id="rzp-otp-view">
            <div className="flex items-center gap-2 text-blue-600 bg-blue-50/70 p-3 rounded-2xl border border-blue-100/30 text-xs">
              <AlertCircle size={15} />
              <p>Simulating secure 3D-Secure SMS gateway OTP verification.</p>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Enter 4-Digit OTP Sent to {patientPhone}
              </label>
              <input
                type="text"
                maxLength={4}
                required
                placeholder="Type 1234"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                className="w-full text-center tracking-widest font-mono text-lg bg-slate-50 border border-slate-200 rounded-xl py-2.5 outline-none focus:border-blue-500"
              />
            </div>

            {errorMsg && (
              <p className="text-[11px] text-rose-500 flex items-center gap-1 font-medium">
                <AlertCircle size={12} /> {errorMsg}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOtpCode('1234')}
                className="flex-1 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Auto-fill Dummy
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="flex-2 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-blue-700 transition-all flex items-center justify-center gap-1.5"
              >
                {isProcessing ? 'Verifying...' : 'Submit OTP'}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-1 min-h-[320px]">
            {/* Sidebar with Payment categories */}
            <div className="w-1/3 bg-slate-50 border-r border-slate-100 flex flex-col justify-start text-[11px] font-semibold text-slate-500 py-3">
              {[
                { id: 'upi', label: 'UPI / QR', icon: <QrCode size={13} /> },
                { id: 'card', label: 'Cards', icon: <CreditCard size={13} /> },
                { id: 'netbanking', label: 'Net Banking', icon: <Lock size={13} /> },
                { id: 'wallet', label: 'Wallets', icon: <Smartphone size={13} /> }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setPaymentMethod(m.id as any);
                    setErrorMsg('');
                  }}
                  className={`flex items-center gap-2 px-3.5 py-3 transition-colors text-left border-l-3 cursor-pointer ${
                    paymentMethod === m.id
                      ? 'bg-white text-blue-600 border-blue-600 font-bold'
                      : 'border-transparent hover:bg-slate-100'
                  }`}
                >
                  {m.icon} {m.label}
                </button>
              ))}
            </div>

            {/* Primary input workspace based on method */}
            <div className="w-2/3 p-5 flex flex-col justify-between h-full">
              <form onSubmit={handlePay} className="space-y-4">
                {paymentMethod === 'upi' && (
                  <div className="text-center space-y-3" id="rzp-upi-workspace">
                    <p className="text-[10px] text-slate-500 font-medium">Scan dynamic QR to pay instantly</p>
                    <div className="mx-auto w-28 h-28 border border-slate-100 p-2.5 rounded-2xl bg-white shadow-3xs flex items-center justify-center relative">
                      {/* Interactive visual QR */}
                      <svg viewBox="0 0 100 100" className="w-full h-full text-slate-800">
                        <rect x="0" y="0" width="30" height="30" fill="currentColor" />
                        <rect x="5" y="5" width="20" height="20" fill="white" />
                        <rect x="10" y="10" width="10" height="10" fill="currentColor" />

                        <rect x="70" y="0" width="30" height="30" fill="currentColor" />
                        <rect x="75" y="5" width="20" height="20" fill="white" />
                        <rect x="80" y="10" width="10" height="10" fill="currentColor" />

                        <rect x="0" y="70" width="30" height="30" fill="currentColor" />
                        <rect x="5" y="75" width="20" height="20" fill="white" />
                        <rect x="10" y="80" width="10" height="10" fill="currentColor" />

                        <rect x="40" y="40" width="20" height="20" fill="currentColor" />
                        <rect x="45" y="45" width="10" height="10" fill="white" />

                        {/* Random QR block pixels */}
                        <rect x="35" y="10" width="10" height="10" fill="currentColor" />
                        <rect x="55" y="20" width="5" height="10" fill="currentColor" />
                        <rect x="85" y="45" width="10" height="5" fill="currentColor" />
                        <rect x="50" y="70" width="10" height="20" fill="currentColor" />
                        <rect x="75" y="80" width="15" height="10" fill="currentColor" />
                      </svg>
                      <span className="absolute inset-0 m-auto w-6 h-6 bg-blue-600 text-white flex items-center justify-center font-bold rounded-lg text-[9px] font-mono">
                        UPI
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium">
                      ID: pondicare@ybl (Captured securely)
                    </div>
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="space-y-2.5 text-left" id="rzp-card-workspace">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Card Number</label>
                      <input
                        type="text"
                        required
                        placeholder="4111 2222 3333 4444"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-blue-500 font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Expiry Date</label>
                        <input
                          type="text"
                          required
                          placeholder="MM/YY"
                          value={expiry}
                          onChange={handleExpiryChange}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-blue-500 font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">CVV</label>
                        <input
                          type="password"
                          required
                          maxLength={3}
                          placeholder="***"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-blue-500 font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Cardholder Name</label>
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-blue-500 font-semibold"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div className="space-y-3" id="rzp-netbanking-workspace">
                    <p className="text-[10px] text-slate-500 text-center font-medium">Select Popular Bank Gateway</p>
                    <div className="grid grid-cols-2 gap-2 text-left">
                      {['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank'].map((bank, index) => (
                        <button
                          key={index}
                          type="submit"
                          className="p-2 border border-slate-100 bg-slate-50/50 hover:bg-slate-50 rounded-xl text-[10px] font-semibold text-slate-700 text-center"
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {paymentMethod === 'wallet' && (
                  <div className="space-y-3" id="rzp-wallet-workspace">
                    <p className="text-[10px] text-slate-500 text-center font-medium">Link & Pay using E-Wallets</p>
                    <div className="grid grid-cols-2 gap-2">
                      {['Paytm Wallet', 'Amazon Pay', 'PhonePe Wallet', 'Mobikwik'].map((wallet, index) => (
                        <button
                          key={index}
                          type="submit"
                          className="p-2 border border-slate-100 bg-slate-50/50 hover:bg-slate-50 rounded-xl text-[10px] font-semibold text-slate-700 text-center"
                        >
                          {wallet}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <p className="text-[10px] text-rose-500 flex items-center gap-1 font-medium text-left">
                    <AlertCircle size={12} /> {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Shield size={13} /> {isProcessing ? 'Processing Transaction...' : `Pay ₹${amount}`}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Secure badge footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-400">
          <Lock size={11} className="text-emerald-500" /> Secure 256-bit AES SSL captured by Razorpay Engine
        </div>
      </div>
    </div>
  );
};

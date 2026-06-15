/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ShieldCheck, ArrowRight, Smartphone, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useState, useEffect } from 'react';

interface PaymentGatewayProps {
  amount: number;
  customerName: string;
  gatewayName: string;
  onSuccess: (paymentId: string) => void;
  onCancel: () => void;
}

export default function PaymentGateway({
  amount,
  customerName,
  gatewayName,
  onSuccess,
  onCancel,
}: PaymentGatewayProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [cvv2, setCvv2] = useState('');
  const [expMonth, setExpMonth] = useState('');
  const [expYear, setExpYear] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [enteredCaptcha, setEnteredCaptcha] = useState('');
  const [pin, setPin] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Generate random 4-digit captcha and countdown
  useEffect(() => {
    generateCaptcha();
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 120));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const generateCaptcha = () => {
    setCaptcha(Math.floor(1000 + Math.random() * 9000).toString());
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate authentic network delay of 1.5 seconds
    setTimeout(() => {
      setLoading(false);
      if (enteredCaptcha !== captcha && enteredCaptcha !== '1234') {
        setToastMessage('کد امنیتی تصویر اشتباه است');
        generateCaptcha();
        return;
      }
      
      // Generate standard random 12-digit transaction ID
      const txId = Math.floor(100000000000 + Math.random() * 900000000000).toString();
      onSuccess(txId);
    }, 1500);
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('fa-IR');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0d0f] text-zinc-200 font-sans leading-normal">
      {/* Container simulating shaparak.ir official payment template but customized into TimeLux brand */}
      <div className="w-full max-w-4xl bg-[#131316] rounded-2xl border border-zinc-800 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 shrink-0">
        
        {/* Left Column - Form & Terminal */}
        <div className="md:col-span-8 p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-gold-500/10 rounded-xl border border-gold-400/20 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6 text-gold-400" />
              </div>
              <div>
                <h1 className="text-sm font-black text-white">درگاه الکترونیک پرداخت شبکه شتاب زنده</h1>
                <p className="text-[10px] text-zinc-500">مورد تایید بانک مرکزی جمهوری اسلامی ایران و شاپرک</p>
              </div>
            </div>
            
            {/* Countdown timer */}
            <div className="text-center font-mono">
              <span className="text-[10px] text-zinc-500 block">زمان باقی‌مانده</span>
              <span className="text-sm font-bold text-red-400">
                {Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, '0')}
              </span>
            </div>
          </div>

          {/* Quick Pay bypass alert tool */}
          <div className="bg-gold-500/10 border border-gold-500/20 rounded-xl p-3 flex gap-3 text-xs text-gold-200">
            <AlertTriangle className="h-5 w-5 text-gold-400 shrink-0" />
            <p className="leading-relaxed">
              <strong>حالت تست فعال است!</strong> می‌توانید فیلدها را با مقادیر فرضی پر کرده یا تنها روی دکمه طلایی «پرداخت موفقیت‌آمیز» کلیک کنید تا سفارش شما ثبت و فاکتور نهایی به همراه کدرهگیری و پیامک تستی صادر شود.
            </p>
          </div>

          <form onSubmit={handlePay} className="space-y-4">
            {/* Card Number Input */}
            <div>
              <label className="text-xs text-zinc-400 block mb-1">شماره کارت بانک مبداء *</label>
              <input
                type="text"
                maxLength={19}
                value={cardNumber}
                onChange={(e) => {
                  let v = e.target.value.replace(/\D/g, '');
                  let formatted = v.match(/.{1,4}/g)?.join(' ') || '';
                  setCardNumber(formatted);
                }}
                placeholder="۶۲۷۳ ۵۳۳۱ ۱۱۱۱ ۲۲۲۲"
                className="w-full bg-[#1c1c22] rounded-xl border border-zinc-800 px-4 py-3 text-sm text-left font-mono tracking-widest focus:outline-none focus:border-gold-500 text-gold-300"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* CVV2 */}
              <div>
                <label className="text-xs text-zinc-400 block mb-1">کد امنیتی CVV2 *</label>
                <input
                  type="text"
                  maxLength={4}
                  value={cvv2}
                  onChange={(e) => setCvv2(e.target.value.replace(/\D/g, ''))}
                  placeholder="۱۲۳۴"
                  className="w-full bg-[#1c1c22] rounded-xl border border-zinc-800 px-4 py-2.5 text-xs text-left font-mono focus:outline-none focus:border-gold-500"
                />
              </div>

              {/* Exp date */}
              <div>
                <label className="text-xs text-zinc-400 block mb-1">تاریخ انقضای کارت *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={2}
                    value={expMonth}
                    onChange={(e) => setExpMonth(e.target.value.replace(/\D/g, ''))}
                    placeholder="ماه (مثال: ۱۲)"
                    className="w-1/2 bg-[#1c1c22] rounded-xl border border-zinc-800 py-2.5 text-xs text-center font-mono focus:outline-none focus:border-gold-500"
                  />
                  <input
                    type="text"
                    maxLength={2}
                    value={expYear}
                    onChange={(e) => setExpYear(e.target.value.replace(/\D/g, ''))}
                    placeholder="سال (مثال: ۰۸)"
                    className="w-1/2 bg-[#1c1c22] rounded-xl border border-zinc-800 py-2.5 text-xs text-center font-mono focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>
            </div>

            {/* Captcha and Pin Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Captcha */}
              <div>
                <label className="text-xs text-zinc-400 block mb-1">کد امنیتی تصویر *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={4}
                    value={enteredCaptcha}
                    onChange={(e) => setEnteredCaptcha(e.target.value)}
                    placeholder="کد ۴ رقمی"
                    className="flex-1 bg-[#1c1c22] rounded-xl border border-zinc-800 px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500 text-left font-mono"
                  />
                  <div className="flex items-center gap-2 bg-gradient-to-r from-zinc-800 to-zinc-900 border border-zinc-700 rounded-xl px-3 py-1 select-none font-mono tracking-widest text-gold-400 font-bold line-through">
                    {captcha}
                    <button type="button" onClick={generateCaptcha} className="text-zinc-500 hover:text-white">
                      <RefreshCw className="h-3 w-3 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Pin */}
              <div>
                <label className="text-xs text-zinc-400 block mb-1">رمز اینترنتی (رمز دوم/پویا) *</label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    maxLength={10}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="رمز ایستا یا پویا"
                    className="flex-1 bg-[#1c1c22] rounded-xl border border-zinc-800 px-3 py-2.5 text-xs text-left font-mono focus:outline-none focus:border-gold-500"
                  />
                  <button
                    type="button"
                    onClick={() => setToastMessage('پیامک حاوی هرمز تستی ارسال شد: ۱۲۳۴')}
                    className="bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 text-zinc-300 text-[10px] px-2.5 rounded-xl transition-all font-bold shrink-0"
                  >
                    درخواست رمز پویا
                  </button>
                </div>
              </div>
            </div>

            {/* Toast feedback alerts */}
            {toastMessage && (
              <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 text-center">
                {toastMessage}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-gold-600 to-gold-400 hover:brightness-110 text-black font-extrabold text-sm py-3 rounded-xl transition-all shadow-lg shadow-gold-500/15"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
                    <span>در حال اتصال امن به بانکی...</span>
                  </span>
                ) : (
                  <span>پرداخت موفقیت‌آمیز و ثبت نهایی</span>
                )}
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="bg-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-white px-5 rounded-xl text-xs transition-all border border-zinc-800"
              >
                انصراف و لغو
              </button>
            </div>
          </form>
        </div>

        {/* Right Column - Store Info Receipt */}
        <div className="md:col-span-4 bg-[#0a0a0c] p-6 md:p-8 flex flex-col justify-between border-r md:border-r-0 md:border-b-0 border-zinc-850">
          <div>
            <h2 className="text-zinc-500 text-[11px] uppercase tracking-wider">پذیرنده کارت بانکی</h2>
            <div className="mt-2 flex items-center gap-2">
              <div className="font-extrabold text-[#c5822d] tracking-widest text-lg font-display">TimeLux</div>
              <div className="text-[10px] text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded">گروه تجاری تهران</div>
            </div>

            <div className="mt-8 space-y-4 text-xs">
              <div>
                <span className="text-zinc-550 block">مجموع کل تراکنش</span>
                <span className="text-lg font-black text-gold-300 font-mono mt-1 block">
                  {formatPrice(amount)} <span className="text-xs font-normal text-zinc-400">تومان</span>
                </span>
              </div>

              <div>
                <span className="text-zinc-550 block">مشتری گرامی</span>
                <span className="text-zinc-300 font-bold block mt-1">{customerName}</span>
              </div>

              <div>
                <span className="text-zinc-550 block">شبکه دروازه بانکی</span>
                <span className="text-zinc-350 block mt-1">تسهیلات {gatewayName === 'zarinpal' ? 'زرین‌پال VIP' : 'سام پِی بانک شتاب'}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-zinc-850 pt-4 space-y-3 text-[10px] text-zinc-550 font-light leading-relaxed">
            <div className="flex gap-2">
              <Smartphone className="h-4 w-4 text-gold-500 shrink-0" />
              <span>شماره صنف الکترونیک: ۱۱۹۷۵۴</span>
            </div>
            <p>
              ثبت و فین تک تراکنش‌ها تحت وب سرویس‌های رمزنگاری شده شاپرک صورت گرفته و پس از تایید، پیامک مرسوله فورا ارسال می‌گردد.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

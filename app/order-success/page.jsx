// 'use client';

// import { CheckCircle, Mail, Home } from 'lucide-react';
// import { useRouter } from 'next/navigation';

// const OrderSuccessPage = () => {
//   const router = useRouter();

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center px-4 py-12">
//       <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
//         <div className="mb-6">
//           <CheckCircle className="w-20 h-20 text-green-500 mx-auto animate-bounce" />
//         </div>
        
//         <h1 className="text-3xl font-bold text-gray-800 mb-4">
//           Inquiry Sent Successfully!
//         </h1>

//         <p className="text-gray-600 mb-6">
//           Thank you for your order. Our team will review it, contact you to confirm, and send your invoice very shortly.
//         </p>

//         <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
//           <div className="flex items-center justify-center gap-2 text-blue-700 mb-2">
//             <Mail className="w-5 h-5" />
//             <span className="font-semibold">Check Your Email</span>
//           </div>
//           <p className="text-sm text-gray-600">
//             A confirmation has been sent to your email. Your invoice will follow after our team confirms your order. Please check your inbox (and spam folder).
//           </p>
//         </div>

//         <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 mb-6">
//           <p className="text-sm text-teal-800">
//             Ordered as a guest? Create an account with the same email to track your
//             orders and access your invoices anytime.
//           </p>
//         </div>

//         <div className="space-y-3">
//           <button
//             onClick={() => router.push('/')}
//             className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 px-6 rounded-md font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
//           >
//             <Home className="w-5 h-5" />
//             Back to Home
//           </button>
          
//           <button
//             onClick={() => router.push('/products')}
//             className="w-full bg-white border-2 border-teal-600 text-teal-600 py-3 px-6 rounded-md font-semibold hover:bg-teal-50 transition-colors"
//           >
//             Continue Shopping
//           </button>
//         </div>
        
//         <p className="text-xs text-gray-500 mt-6">
//           Order ID: #{Math.random().toString(36).substr(2, 9).toUpperCase()}
//         </p>
//       </div>
//     </div>
//   );
// };
'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle,
  Mail,
  Home,
  LayoutDashboard,
  ShoppingCart,
  CreditCard,
  Building2,
  Package,
  User,
  Phone,
  MapPin,
  StickyNote,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const OrderSuccessPage = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [snapshot, setSnapshot] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('orderSuccessSnapshot');
      if (raw) {
        setSnapshot(JSON.parse(raw));
        sessionStorage.removeItem('orderSuccessSnapshot');
      }
    } catch (e) {
      console.error('Failed to read order snapshot:', e);
    } finally {
      setReady(true);
    }
  }, []);

  const formatMoney = (value) => {
    const num = Number(value || 0);
    return num.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    });
  };

  const paymentLabel =
    snapshot?.paymentMethod === 'bank' ? 'Bank Transfer' : 'Credit Card';
  const PaymentIcon =
    snapshot?.paymentMethod === 'bank' ? Building2 : CreditCard;

  const c = snapshot?.customer || {};

  // Build a single-line address string, skipping any missing/blank parts
  const addressLine = [c.address, c.city, c.state, c.postalCode]
    .filter((v) => v && String(v).trim() !== '')
    .join(', ');

  const hasNotes = c.notes && c.notes.trim() !== '';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-white px-4 py-12">
      <div className="mx-auto w-full max-w-3xl">
        {/* Main card */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
          {/* Header with bouncing tick */}
          <div className="border-b border-gray-100 bg-gradient-to-b from-green-50/60 to-white px-8 py-10 text-center">
            <div className="mb-6">
              <CheckCircle className="mx-auto h-20 w-20 animate-bounce text-green-500" />
            </div>
            <h1 className="mb-3 text-3xl font-bold tracking-tight text-gray-900">
              Inquiry Sent Successfully!
            </h1>
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-gray-600">
              Thank you for your order. Our team will review it, contact you to
              confirm, and send your invoice very shortly.
            </p>
          </div>

          {/* Order details */}
          {ready && snapshot && (
            <div>
              {/* Meta strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-8 py-4">
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-teal-600" />
                  <h2 className="text-base font-semibold text-gray-900">
                    Order Details
                  </h2>
                </div>
                {snapshot.placedAt && (
                  <p className="text-xs text-gray-500">
                    Placed on{' '}
                    {new Date(snapshot.placedAt).toLocaleString('en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                )}
              </div>

              {/* Customer details */}
              <div className="border-b border-gray-100 px-8 py-5">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Customer Details
                </h3>
                <div className="grid grid-cols-1 gap-3 text-sm text-gray-700 sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <User className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Full Name</p>
                      <p className="font-medium text-gray-900">
                        {c.name || '—'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Mail className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" />
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">Email</p>
                      <p className="truncate font-medium text-gray-900">
                        {c.email || '—'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Phone className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Phone</p>
                      <p className="font-medium text-gray-900">
                        {c.phone || '—'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Building2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Payment Method</p>
                      <p className="font-medium text-gray-900">
                        {paymentLabel}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Address */}
                <div className="mt-4 flex items-start gap-2 border-t border-gray-100 pt-4 text-sm text-gray-700">
                  <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Shipping Address</p>
                    <p className="font-medium text-gray-900">
                      {addressLine || '—'}
                    </p>
                    {(c.zone || c.state) && (
                      <p className="mt-0.5 text-xs text-gray-500">
                        State / Zone: {c.state || '—'}
                        {c.zone && c.zone !== c.state
                          ? ` (zone: ${c.zone})`
                          : ''}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="px-8 py-5">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Items
                </h3>
                <ul className="divide-y divide-gray-100">
                  {snapshot.items?.map((item, idx) => (
                    <li
                      key={item.id || idx}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.name || 'Product'}
                            className="h-12 w-12 flex-shrink-0 rounded-md border border-gray-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-md bg-gray-100">
                            <ShoppingCart className="h-5 w-5 text-gray-400" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-900">
                            {item.name || item.title || 'Product'}
                          </p>
                          <p className="text-xs text-gray-500">
                            Qty {item.quantity} × {formatMoney(item.unitPrice)}
                            {item.discount > 0 && (
                              <span className="ml-2 text-green-600">
                                (saved {formatMoney(item.discount)})
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-gray-900">
                        {formatMoney(item.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Total */}
              <div className="space-y-2 border-t border-gray-100 bg-gray-50/70 px-8 py-5">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span className="flex items-center gap-1.5">
                    <PaymentIcon className="h-4 w-4 text-gray-400" />
                    Payment Method
                  </span>
                  <span className="font-medium text-gray-900">
                    {paymentLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-gray-200 pt-3">
                  <span className="text-base font-semibold text-gray-900">
                    Total
                  </span>
                  <span className="text-lg font-bold text-teal-700">
                    {formatMoney(snapshot.total)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Additional Notes (only if filled) — now before Check Your Email */}
          {ready && snapshot && hasNotes && (
            <div className="border-t border-gray-100 px-8 py-5">
              <div className="flex items-start gap-2 text-sm text-gray-700">
                <StickyNote className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Additional Notes
                  </p>
                  <p className="mt-1 whitespace-pre-line text-gray-900">
                    {c.notes}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Check Your Email (bottom) */}
          <div className="border-t border-gray-100 px-8 py-6">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
              <div className="mb-1.5 flex items-center gap-2 text-blue-700">
                <Mail className="h-4 w-4" />
                <span className="text-sm font-semibold">Check Your Email</span>
              </div>
              <p className="text-sm leading-relaxed text-gray-600">
                A confirmation has been sent to your email. Your invoice will
                follow after our team confirms your order. Please check your
                inbox (and spam folder).
              </p>
            </div>
          </div>
        </div>

        {/* Actions — same row */}
      {/* Actions — same row */}
<div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
  {user ? (
    <button
      onClick={() => router.push('/products')}
      className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-teal-600 to-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md"
    >
      <ShoppingCart className="h-4 w-4" />
      Continue Shopping
    </button>
  ) : (
    <button
      onClick={() => router.push('/')}
      className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-teal-600 to-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md"
    >
      <Home className="h-4 w-4" />
      Back to Home
    </button>
  )}
  

          {user ? (
            <button
              onClick={() => router.push('/dashboard/my-inquiries')}
              className="flex items-center justify-center gap-2 rounded-lg border-2 border-teal-600 bg-white px-6 py-3 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-50"
            >
              <LayoutDashboard className="h-4 w-4" />
              Go to My Inquiries
            </button>
          ) : (
            <button
              onClick={() => router.push('/products')}
              className="flex items-center justify-center gap-2 rounded-lg border-2 border-teal-600 bg-white px-6 py-3 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-50"
            >
              <ShoppingCart className="h-4 w-4" />
              Continue Shopping
            </button>
          )}
        </div>

        {ready && !snapshot && (
          <p className="mt-6 text-center text-xs text-gray-400">
            Order details are no longer available (page was refreshed). Check
            your email for the confirmation.
          </p>
        )}
      </div>
    </div>
  );
};

export default OrderSuccessPage;
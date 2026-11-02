'use client';

import { CheckCircle, Mail, Home } from 'lucide-react';
import { useRouter } from 'next/navigation';

const OrderSuccessPage = () => {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="mb-6">
          <CheckCircle className="w-20 h-20 text-green-500 mx-auto animate-bounce" />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          Inquiry Sent Successfully!
        </h1>

        <p className="text-gray-600 mb-6">
          Thank you for your order. Our team will review it, contact you to confirm, and send your invoice very shortly.
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-center gap-2 text-blue-700 mb-2">
            <Mail className="w-5 h-5" />
            <span className="font-semibold">Check Your Email</span>
          </div>
          <p className="text-sm text-gray-600">
            A confirmation has been sent to your email. Your invoice will follow after our team confirms your order. Please check your inbox (and spam folder).
          </p>
        </div>

        <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-teal-800">
            Ordered as a guest? Create an account with the same email to track your
            orders and access your invoices anytime.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => router.push('/')}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 px-6 rounded-md font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" />
            Back to Home
          </button>
          
          <button
            onClick={() => router.push('/products')}
            className="w-full bg-white border-2 border-teal-600 text-teal-600 py-3 px-6 rounded-md font-semibold hover:bg-teal-50 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
        
        <p className="text-xs text-gray-500 mt-6">
          Order ID: #{Math.random().toString(36).substr(2, 9).toUpperCase()}
        </p>
      </div>
    </div>
  );
};

export default OrderSuccessPage;

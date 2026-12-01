"use client";

import React from "react";
import { Copy, CheckCheck } from "lucide-react";

interface UpiPaymentMetaProps {
  upiId?: string;
  copied: boolean;
  onCopy: () => void;
  showHindiFooter?: boolean;
}

export default function UpiPaymentMeta({
  upiId = "aggarwalvaishvikassangathan@idbi",
  copied,
  onCopy,
  showHindiFooter = false,
}: UpiPaymentMetaProps) {
  return (
    <div className="w-full flex flex-col items-center">
      {/* Single-line UPI ID row */}
      <div className="mt-2.5 w-full flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#E8DFD3]">
        <span className="text-[10.5px] sm:text-[11px] font-bold text-[#7F160C] whitespace-nowrap shrink-0">
          UPI ID:
        </span>
        <span className="font-mono text-[10.5px] sm:text-[11px] font-bold text-[#7F160C] select-all whitespace-nowrap overflow-x-auto no-scrollbar">
          {upiId}
        </span>
        <button
          type="button"
          onClick={onCopy}
          className="shrink-0 p-1 rounded hover:bg-[#FAF3EA] text-[#007A5E] hover:text-[#0B6E4F] cursor-pointer transition-colors"
          title="Copy UPI ID"
        >
          {copied ? (
            <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {copied && (
        <p className="text-[10px] text-emerald-600 font-bold mt-1">
          UPI ID कॉपी हो गई! (Copied)
        </p>
      )}

      {/* Official BHIM UPI Wordmark */}
      <div className="mt-3 pt-2.5 border-t border-gray-100 w-full flex items-center justify-center">
        <svg
          viewBox="0 0 180 28"
          className="h-5 w-auto"
          aria-label="BHIM UPI"
          role="img"
        >
          {/* BHIM text */}
          <text
            x="6"
            y="20"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="16"
            fill="#1D1D1B"
            letterSpacing="0.5"
          >
            BHIM
          </text>
          {/* BHIM / UPI Dual Chevrons (Saffron + Green) */}
          <polygon points="62,4 73,14 62,24 66,14" fill="#F37021" />
          <polygon points="70,4 81,14 70,24 74,14" fill="#098B45" />
          {/* UPI text */}
          <text
            x="88"
            y="20"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="16"
            fill="#58595B"
            letterSpacing="0.8"
          >
            UPI
          </text>
          {/* Subtext */}
          <text
            x="126"
            y="12"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="700"
            fontSize="5.5"
            fill="#58595B"
          >
            UNIFIED
          </text>
          <text
            x="126"
            y="18"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="700"
            fontSize="5.5"
            fill="#58595B"
          >
            PAYMENTS
          </text>
          <text
            x="126"
            y="24"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="700"
            fontSize="5.5"
            fill="#58595B"
          >
            INTERFACE
          </text>
        </svg>
      </div>

      {/* Real Payment App Logos: Google Pay, PhonePe, Paytm */}
      <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
        {/* Google Pay Official Logo */}
        <div
          className="h-7 px-2.5 rounded-md bg-white border border-gray-200 shadow-2xs flex items-center justify-center"
          title="Google Pay"
        >
          <svg viewBox="0 0 88 26" className="h-4 w-auto" aria-label="Google Pay" role="img">
            {/* Official 4-color Google G */}
            <path
              d="M19.5 13.2c0-.7-.1-1.3-.2-2H10.5v3.8h5c-.2 1.2-.9 2.2-1.9 2.9v2.4h3.1c1.8-1.7 2.8-4.1 2.8-7.1z"
              fill="#4285F4"
            />
            <path
              d="M10.5 22.3c2.5 0 4.7-.8 6.2-2.3l-3.1-2.4c-.8.6-1.9.9-3.1.9-2.4 0-4.5-1.6-5.2-3.8H2.1v2.5c1.5 3.1 4.7 5.1 8.4 5.1z"
              fill="#34A853"
            />
            <path
              d="M5.3 14.7c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V8.6H2.1C1.4 9.9 1 11.4 1 12.9s.4 3 1.1 4.3l3.2-2.5z"
              fill="#FBBC05"
            />
            <path
              d="M10.5 7.3c1.4 0 2.6.5 3.6 1.4l2.7-2.7C15.1 4.5 13 3.6 10.5 3.6 6.8 3.6 3.6 5.6 2.1 8.6l3.2 2.5c.7-2.2 2.8-3.8 5.2-3.8z"
              fill="#EA4335"
            />
            {/* "Pay" wordmark */}
            <text
              x="25"
              y="18.5"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="600"
              fontSize="15"
              fill="#5F6368"
            >
              Pay
            </text>
          </svg>
        </div>

        {/* PhonePe Official Logo */}
        <div
          className="h-7 px-2.5 rounded-md bg-white border border-gray-200 shadow-2xs flex items-center justify-center"
          title="PhonePe"
        >
          <svg viewBox="0 0 96 26" className="h-4 w-auto" aria-label="PhonePe" role="img">
            <circle cx="12" cy="13" r="10.5" fill="#5F259F" />
            <text
              x="12"
              y="17.5"
              textAnchor="middle"
              fontFamily="Arial, sans-serif"
              fontWeight="700"
              fontSize="13"
              fill="#FFFFFF"
            >
              पे
            </text>
            <text
              x="27"
              y="17.5"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="700"
              fontSize="13.5"
              fill="#5F259F"
            >
              PhonePe
            </text>
          </svg>
        </div>

        {/* Paytm Official Logo */}
        <div
          className="h-7 px-2.5 rounded-md bg-white border border-gray-200 shadow-2xs flex items-center justify-center"
          title="Paytm"
        >
          <svg viewBox="0 0 74 26" className="h-4 w-auto" aria-label="Paytm" role="img">
            <text
              x="4"
              y="18"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="900"
              fontSize="15"
              fill="#002970"
            >
              Pay
            </text>
            <text
              x="33"
              y="18"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="900"
              fontSize="15"
              fill="#00BAF2"
            >
              tm
            </text>
            <rect x="4" y="21" width="60" height="2" rx="1" fill="#00BAF2" />
          </svg>
        </div>
      </div>

      {showHindiFooter && (
        <div className="mt-2.5 pt-2 border-t border-gray-100 w-full text-[10px] text-gray-500 font-medium leading-tight">
          <p>सभी UPI Apps से भुगतान स्वीकार किया जाता है ।</p>
          <p className="text-[9px] text-gray-400 mt-0.5">
            Payment Accepted from all UPI Apps
          </p>
        </div>
      )}
    </div>
  );
}

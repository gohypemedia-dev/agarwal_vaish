"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { INDIA_STATES } from "@/lib/india-states";
import {
  BUDGET_ROLES,
  type BudgetParticipantDetails,
} from "@/lib/budget-expectations-data";

interface ParticipantDetailsModalProps {
  open: boolean;
  initialValues?: BudgetParticipantDetails | null;
  onSave: (details: BudgetParticipantDetails) => void;
  onCancel: () => void;
  saving?: boolean;
}

const STATE_NAMES = Object.keys(INDIA_STATES).sort();

function ParticipantDetailsForm({
  initialValues,
  onSave,
  onCancel,
  saving = false,
}: Omit<ParticipantDetailsModalProps, "open">) {
  const [name, setName] = useState(initialValues?.name || "");
  const [phone, setPhone] = useState(initialValues?.phone || "");
  const [email, setEmail] = useState(initialValues?.email || "");
  const [state, setState] = useState(initialValues?.state || "");
  const [city, setCity] = useState(initialValues?.city || "");
  const [role, setRole] = useState(initialValues?.role || "");
  const [error, setError] = useState("");

  const cities = state && INDIA_STATES[state] ? [...INDIA_STATES[state]].sort() : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const digits = phone.replace(/\D/g, "");
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (digits.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!state) {
      setError("Please select your state.");
      return;
    }
    if (!city) {
      setError("Please select your district / city.");
      return;
    }
    if (!role) {
      setError("Please select your role.");
      return;
    }

    onSave({
      name: cleanName,
      phone: digits.slice(-10),
      email: cleanEmail || undefined,
      state,
      city,
      role,
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-[600px] bg-white rounded-2xl shadow-2xl border border-[#E8DFD3] my-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 pt-5 sm:pt-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="font-sans text-lg sm:text-xl font-bold text-[#1F1712]">
              Tell Us About Yourself (आपकी पहचान क्या है?)
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-gray-500">
              Your details will help us understand budget expectations across different communities.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form
          data-lenis-prevent
          onSubmit={handleSubmit}
          className="px-5 sm:px-7 py-5 space-y-4 max-h-[78vh] overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="block text-sm font-semibold text-[#1F1712] mb-1.5">
              <span className="text-red-500 mr-1">*</span>Full Name (पूरा नाम)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full h-11 px-3.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#7F160C] focus:ring-2 focus:ring-[#7F160C]/15"
              required
            />
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-sm font-semibold text-[#1F1712] mb-1.5">
              <span className="text-red-500 mr-1">*</span>Phone Number (मोबाइल नंबर)
            </label>
            <div className="flex items-center h-11 rounded-lg border border-gray-300 focus-within:border-[#7F160C] focus-within:ring-2 focus-within:ring-[#7F160C]/15 overflow-hidden bg-white">
              <span className="inline-flex items-center gap-1.5 px-3 h-full bg-gray-50 border-r border-gray-200 text-sm font-medium text-gray-700 shrink-0">
                <span aria-hidden="true">🇮🇳</span>
                <span>+91</span>
              </span>
              <input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, "").slice(0, 10))}
                placeholder="Enter 10-digit mobile number"
                className="w-full h-full px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-[#1F1712] mb-1.5">
              Email (ईमेल)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              className="w-full h-11 px-3.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#7F160C] focus:ring-2 focus:ring-[#7F160C]/15"
            />
          </div>

          {/* State */}
          <div>
            <label className="block text-sm font-semibold text-[#1F1712] mb-1.5">
              <span className="text-red-500 mr-1">*</span>State (राज्य)
            </label>
            <select
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setCity("");
              }}
              className="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm text-gray-900 focus:outline-none focus:border-[#7F160C] focus:ring-2 focus:ring-[#7F160C]/15"
              required
            >
              <option value="">Select state</option>
              {STATE_NAMES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* District / City */}
          {state && (
            <div>
              <label className="block text-sm font-semibold text-[#1F1712] mb-1.5">
                <span className="text-red-500 mr-1">*</span>District / City (जिला / शहर)
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm text-gray-900 focus:outline-none focus:border-[#7F160C] focus:ring-2 focus:ring-[#7F160C]/15"
                required
              >
                <option value="">Select district / city</option>
                {(cities.length > 0 ? cities : [state]).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Role */}
          <div>
            <label className="block text-sm font-semibold text-[#1F1712]">
              <span className="text-red-500 mr-1">*</span>Your Role (आपकी पहचान क्या है?)
            </label>
            <p className="text-xs text-gray-500 mb-1.5">
              Select the category that best describes you.
            </p>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm text-gray-900 focus:outline-none focus:border-[#7F160C] focus:ring-2 focus:ring-[#7F160C]/15"
              required
            >
              <option value="">Select your role</option>
              {BUDGET_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="flex-1 h-11 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 h-11 rounded-lg bg-[#7F160C] hover:bg-[#69120A] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save & Next"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ParticipantDetailsModal(props: ParticipantDetailsModalProps) {
  if (!props.open) return null;
  const formKey = props.initialValues
    ? `${props.initialValues.phone}-${props.initialValues.name}-${props.initialValues.role}`
    : "new-participant";
  return (
    <ParticipantDetailsForm
      key={formKey}
      initialValues={props.initialValues}
      onSave={props.onSave}
      onCancel={props.onCancel}
      saving={props.saving}
    />
  );
}

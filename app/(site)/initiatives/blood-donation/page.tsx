"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Droplet,
  CheckCircle2,
  Loader2,
  Phone,
  MapPin,
  HeartPulse,
  MessageCircle,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import HeadingDivider from "@/components/HeadingDivider";
import { VAISH_GOTRAS, BLOOD_GROUPS } from "@/lib/initiatives-config";

export default function BloodDonationPage() {
  const { lang } = useApp();

  const [formData, setFormData] = useState({
    fullName: "",
    gender: "Male",
    dob: "",
    age: "",
    bloodGroup: "O+",
    gotra: "Garg",
    phone: "",
    alternatePhone: "",
    email: "",
    city: "",
    state: "Haryana",
    address: "",
    lastDonatedDate: "",
    availabilityStatus: "AVAILABLE",
    medicalConditions: "",
    willingForEmergency: true,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedDonorId, setSubmittedDonorId] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const target = e.target;
    if (target instanceof HTMLInputElement && target.type === "checkbox") {
      setFormData((prev) => ({ ...prev, [target.name]: target.checked }));
    } else {
      setFormData((prev) => ({ ...prev, [target.name]: target.value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!formData.fullName.trim()) {
      setErrorMessage(lang === "hi" ? "कृपया पूरा नाम दर्ज करें।" : "Please enter your full name.");
      return;
    }
    if (!formData.bloodGroup) {
      setErrorMessage(lang === "hi" ? "कृपया ब्लड ग्रुप चुनें।" : "Please select your blood group.");
      return;
    }
    if (!formData.phone.trim() || formData.phone.replace(/\D/g, "").length < 10) {
      setErrorMessage(
        lang === "hi"
          ? "कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें।"
          : "Please enter a valid 10-digit mobile number."
      );
      return;
    }
    if (!formData.city.trim()) {
      setErrorMessage(lang === "hi" ? "कृपया शहर दर्ज करें।" : "Please enter your city.");
      return;
    }
    if (formData.age) {
      const numAge = parseInt(formData.age, 10);
      if (isNaN(numAge) || numAge < 18 || numAge > 65) {
        setErrorMessage(
          lang === "hi"
            ? "रक्तदान के लिए आयु 18 से 65 वर्ष के बीच होनी चाहिए।"
            : "Donor age must be between 18 and 65 years."
        );
        return;
      }
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/initiatives/blood-donation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Submission failed");
      }

      setSubmittedDonorId(data.donorId);
    } catch (err: any) {
      setErrorMessage(err.message || "An error occurred while submitting.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#FFFDF9] text-[#1F1712] font-sans selection:bg-[#7F160C] selection:text-white min-h-[90vh] py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* PAGE HEADER */}
        <div className="text-center space-y-3 mb-10">
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-[#7F160C] tracking-tight">
            {lang === "hi" ? "रक्तदान पंजीकरण (Blood Donor Registration)" : "Blood Donor Registration"}
          </h1>
          <HeadingDivider className="mt-2" />
          <p className="text-xs sm:text-sm text-gray-600 max-w-2xl mx-auto">
            {lang === "hi"
              ? "अग्रवाल वैश्य विकास संगठन के राज्यव्यापी रक्तदान नेटवर्क से जुड़ें। आपका एक रक्तदान किसी जरूरतमंद का जीवन बचा सकता है।"
              : "Join Aggarwal Vaish Vikas Sangathan's statewide blood donation helpline network. Register as a voluntary blood donor to help save lives in medical emergencies."}
          </p>
        </div>

        {/* SUCCESS CARD */}
        {submittedDonorId ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border-2 border-emerald-400 shadow-xl text-center space-y-6 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h2 className="font-serif font-bold text-2xl text-emerald-900">
                {lang === "hi" ? "रक्तदाता पंजीकरण सफल रहा!" : "Blood Donor Registered Successfully!"}
              </h2>
              <p className="text-sm text-gray-600 max-w-md mx-auto">
                {lang === "hi"
                  ? "आपका विवरण संगठन के रक्तदान प्रकोष्ठ (Blood Donation Committee) के पास सुरक्षित रूप से दर्ज हो गया है। आवश्यकता पड़ने पर हमारी टीम आपसे संपर्क करेगी।"
                  : "Thank you for volunteering! Your donor profile has been received by our Blood Donation Helpline Committee and will be available in the emergency directory."}
              </p>
            </div>

            <div className="p-4 bg-[#FFF9F2] rounded-2xl border border-[#E8DFD3] inline-block max-w-sm w-full">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                {lang === "hi" ? "आपकी रक्तदाता आईडी" : "Donor Reference ID"}
              </span>
              <span className="font-mono text-xl font-bold text-[#7F160C] block mt-1">
                {submittedDonorId}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <a
                href={`https://wa.me/919416035000?text=${encodeURIComponent(
                  `नमस्ते, मैंने रक्तदान प्रकोष्ठ में रक्तदाता के रूप में पंजीकरण किया है। मेरी डोनर आईडी: ${submittedDonorId} (Blood Group: ${formData.bloodGroup})`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{lang === "hi" ? "WhatsApp पर सूचित करें" : "Notify on WhatsApp"}</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmittedDonorId(null);
                  setFormData({
                    fullName: "",
                    gender: "Male",
                    dob: "",
                    age: "",
                    bloodGroup: "O+",
                    gotra: "Garg",
                    phone: "",
                    alternatePhone: "",
                    email: "",
                    city: "",
                    state: "Haryana",
                    address: "",
                    lastDonatedDate: "",
                    availabilityStatus: "AVAILABLE",
                    medicalConditions: "",
                    willingForEmergency: true,
                  });
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-[#E8DFD3] bg-[#FFF9F2] hover:bg-[#FAF3EA] text-[#7F160C] font-bold text-sm transition-colors cursor-pointer"
              >
                {lang === "hi" ? "नया रक्तदाता पंजीकृत करें" : "Register Another Donor"}
              </button>
            </div>

            <div className="pt-2">
              <Link href="/initiatives" className="text-xs font-bold text-gray-500 hover:text-[#7F160C]">
                ← {lang === "hi" ? "सभी प्रकल्प देखें" : "Back to Initiatives"}
              </Link>
            </div>
          </div>
        ) : (
          /* REGISTRATION FORM */
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E8DFD3] shadow-sm space-y-8"
          >
            {errorMessage && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold">
                {errorMessage}
              </div>
            )}

            {/* SECTION 1: PERSONAL & BLOOD GROUP DETAILS */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2">
                <User className="w-4 h-4 text-[#7F160C]" />
                <h2 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "1. व्यक्तिगत एवं ब्लड ग्रुप विवरण" : "1. Donor & Blood Group Details"}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "पूरा नाम *" : "Full Name *"}
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Ankit Singhal"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "ब्लड ग्रुप (Blood Group) *" : "Blood Group *"}
                  </label>
                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    required
                    className="w-full p-2.5 rounded-xl border-2 border-[#7F160C]/40 bg-[#FFF9F2] text-sm font-bold text-[#7F160C] focus:border-[#7F160C] outline-none"
                  >
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "लिंग (Gender)" : "Gender"}
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm bg-white focus:border-[#7F160C] outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "आयु (18-65 वर्ष)" : "Age (18-65 Yrs)"}
                  </label>
                  <input
                    type="number"
                    name="age"
                    min={18}
                    max={65}
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="e.g. 26"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "जन्म तिथि (DOB)" : "Date of Birth"}
                  </label>
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "गोत्र (Gotra)" : "Gotra"}
                  </label>
                  <select
                    name="gotra"
                    value={formData.gotra}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm bg-white focus:border-[#7F160C] outline-none"
                  >
                    {VAISH_GOTRAS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* SECTION 2: CONTACT & LOCATION */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2">
                <MapPin className="w-4 h-4 text-[#7F160C]" />
                <h2 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "2. संपर्क एवं पता विवरण" : "2. Contact & Location Details"}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "मोबाइल नंबर (WhatsApp) *" : "Mobile Number (WhatsApp) *"}
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="98123XXXXX"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "वैकल्पिक नंबर" : "Alternate Phone"}
                  </label>
                  <input
                    type="tel"
                    name="alternatePhone"
                    value={formData.alternatePhone}
                    onChange={handleChange}
                    placeholder="Optional"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "ईमेल पता" : "Email Address"}
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "शहर / जिला *" : "City / District *"}
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Gurugram / Hisar"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "राज्य *" : "State *"}
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    required
                    placeholder="Haryana"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "पूरा पता / क्षेत्र" : "Area / Address"}
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="e.g. Sector 14, Near Civil Hospital"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 3: DONATION READINESS & MEDICAL INFO */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2">
                <HeartPulse className="w-4 h-4 text-[#7F160C]" />
                <h2 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "3. रक्तदान उपलब्धता एवं स्वास्थ्य जानकारी" : "3. Availability & Health Details"}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "उपलब्धता स्थिति (Availability)" : "Availability Status"}
                  </label>
                  <select
                    name="availabilityStatus"
                    value={formData.availabilityStatus}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm bg-white focus:border-[#7F160C] outline-none"
                  >
                    <option value="AVAILABLE">Available Anytime</option>
                    <option value="EMERGENCY_ONLY">Emergency Cases Only</option>
                    <option value="TEMPORARILY_UNAVAILABLE">Temporarily Unavailable</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "अंतिम रक्तदान तिथि (यदि पहले किया हो)" : "Last Blood Donation Date (if any)"}
                  </label>
                  <input
                    type="date"
                    name="lastDonatedDate"
                    value={formData.lastDonatedDate}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {lang === "hi" ? "स्वास्थ्य संबंधी कोई विशेष जानकारी (वैकल्पिक)" : "Medical Conditions / Notes (Optional)"}
                </label>
                <textarea
                  name="medicalConditions"
                  value={formData.medicalConditions}
                  onChange={handleChange}
                  rows={2}
                  placeholder={
                    lang === "hi"
                      ? "जैसे: कोई नियमित दवा, मधुमेह/BP नहीं है आदि..."
                      : "e.g. No chronic illness, fit to donate, or any medication details..."
                  }
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none resize-none"
                />
              </div>

              <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FFF9F2] border border-[#E8DFD3] cursor-pointer">
                <input
                  type="checkbox"
                  name="willingForEmergency"
                  checked={formData.willingForEmergency}
                  onChange={handleChange}
                  className="mt-0.5 w-4 h-4 accent-[#7F160C] rounded cursor-pointer"
                />
                <span className="text-xs text-gray-700 leading-relaxed font-medium">
                  {lang === "hi"
                    ? "मैं स्वेच्छा से आपातकालीन स्थिति में रक्तदान करने के लिए सहमत हूँ और संगठन के समन्वयकों को संपर्क करने की अनुमति देता/देती हूँ।"
                    : "I voluntarily consent to donate blood during emergencies and authorize Sangathan coordinators to contact me when a compatible patient needs blood."}
                </span>
              </label>
            </div>

            {/* SUBMIT BUTTON */}
            <div className="pt-4 border-t border-[#E8DFD3] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Droplet className="w-4 h-4 text-[#7F160C] shrink-0" />
                <span>
                  {lang === "hi"
                    ? "आपका डेटा केवल रक्तदान सहायता हेतु उपयोग किया जाएगा।"
                    : "Your contact details are kept secure with the Blood Donation Committee."}
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#7F160C] hover:bg-[#681109] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{lang === "hi" ? "पंजीकरण हो रहा है..." : "Submitting..."}</span>
                  </>
                ) : (
                  <>
                    <Droplet className="w-4 h-4" />
                    <span>{lang === "hi" ? "रक्तदाता पंजीकरण जमा करें" : "Register as Blood Donor"}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

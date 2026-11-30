"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  HeartHandshake,
  Building,
  CheckCircle2,
  Loader2,
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  Globe,
  FileText,
  BadgeCheck,
  MessageCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import HeadingDivider from "@/components/HeadingDivider";
import { BUSINESS_CATEGORIES } from "@/lib/initiatives-config";

export default function BusinessExchangePage() {
  const { lang } = useApp();

  const [formData, setFormData] = useState({
    businessName: "",
    ownerName: "",
    category: BUSINESS_CATEGORIES[0],
    industry: "",
    phone: "",
    alternatePhone: "",
    email: "",
    city: "",
    state: "Haryana",
    address: "",
    pincode: "",
    description: "",
    offerings: "",
    requirements: "",
    yearEstablished: "",
    gstin: "",
    website: "",
    turnoverRange: "₹50 Lakh - ₹2 Crore",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedListingId, setSubmittedListingId] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!formData.businessName.trim()) {
      setErrorMessage(lang === "hi" ? "कृपया व्यापार / फर्म का नाम दर्ज करें।" : "Please enter business/firm name.");
      return;
    }
    if (!formData.ownerName.trim()) {
      setErrorMessage(lang === "hi" ? "कृपया संचालक / प्रोपराइटर का नाम दर्ज करें।" : "Please enter owner/proprietor name.");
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
    if (!formData.email.trim()) {
      setErrorMessage(lang === "hi" ? "कृपया ईमेल दर्ज करें।" : "Please enter email address.");
      return;
    }
    if (!formData.city.trim()) {
      setErrorMessage(lang === "hi" ? "कृपया शहर दर्ज करें।" : "Please enter city.");
      return;
    }
    if (!formData.description.trim()) {
      setErrorMessage(
        lang === "hi"
          ? "कृपया व्यापार एवं उत्पादों का संक्षिप्त विवरण दर्ज करें।"
          : "Please enter business description and products/services."
      );
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/initiatives/business-exchange", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Submission failed");
      }

      setSubmittedListingId(data.listingId);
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
            {lang === "hi" ? "व्यापार विनिमय पंजीकरण" : "Business Exchange Registration"}
          </h1>
          <HeadingDivider className="mt-2" />
          <p className="text-xs sm:text-sm text-gray-600 max-w-2xl mx-auto">
            {lang === "hi"
              ? "वैश्य बंधुओं के आपसी व्यापार संवर्धन, B2B नेटवर्किंग, डीलरशिप व साझेदारी हेतु आधिकारिक मंच। अपने व्यवसाय का विवरण दर्ज कर पूरे प्रदेश के वैश्य उद्यमियों से जुड़ें।"
              : "Empowering Vaish entrepreneurs, manufacturers, and traders through strategic networking, B2B partnerships, distributorships, and mutual trade exchange."}
          </p>
        </div>

        {/* SUCCESS CARD */}
        {submittedListingId ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border-2 border-emerald-400 shadow-xl text-center space-y-6 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h2 className="font-serif font-bold text-2xl text-emerald-900">
                {lang === "hi" ? "व्यापार विवरण सफलतापूर्वक पंजीकृत हुआ!" : "Business Listing Registered!"}
              </h2>
              <p className="text-sm text-gray-600 max-w-md mx-auto">
                {lang === "hi"
                  ? "आपके प्रतिष्ठान का विवरण संगठन के व्यापार विनिमय प्रकोष्ठ (Business Exchange Committee) के पास सुरक्षित दर्ज हो गया है। सत्यापन के बाद यह नेटवर्क डायरेक्टरी में शामिल होगा।"
                  : "Your business listing has been registered with the Sangathan Business Exchange Committee. Our coordination team will review and connect with you."}
              </p>
            </div>

            <div className="p-4 bg-[#FFF9F2] rounded-2xl border border-[#E8DFD3] inline-block max-w-sm w-full">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                {lang === "hi" ? "आपकी व्यापार लिस्टिंग संदर्भ आईडी" : "Listing Reference ID"}
              </span>
              <span className="font-mono text-xl font-bold text-[#7F160C] block mt-1">
                {submittedListingId}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <a
                href={`https://wa.me/919416035000?text=${encodeURIComponent(
                  `नमस्ते, मैंने व्यापार विनिमय प्रकोष्ठ में अपनी फर्म का पंजीकरण किया है। मेरी रेफरेंस आईडी: ${submittedListingId}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{lang === "hi" ? "WhatsApp पर सूचित करें" : "Share on WhatsApp"}</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmittedListingId(null);
                  setFormData({
                    businessName: "",
                    ownerName: "",
                    category: BUSINESS_CATEGORIES[0],
                    industry: "",
                    phone: "",
                    alternatePhone: "",
                    email: "",
                    city: "",
                    state: "Haryana",
                    address: "",
                    pincode: "",
                    description: "",
                    offerings: "",
                    requirements: "",
                    yearEstablished: "",
                    gstin: "",
                    website: "",
                    turnoverRange: "₹50 Lakh - ₹2 Crore",
                  });
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm transition-all cursor-pointer"
              >
                {lang === "hi" ? "अन्य व्यापार दर्ज करें" : "Register Another Business"}
              </button>
            </div>
          </div>
        ) : (
          /* REGISTRATION FORM */
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E8DFD3] shadow-lg space-y-8"
          >
            {errorMessage && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold flex items-center gap-2">
                <span>⚠️ {errorMessage}</span>
              </div>
            )}

            {/* SECTION 1: BUSINESS & OWNER INFO */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2 text-[#7F160C]">
                <Building className="w-5 h-5 shrink-0" />
                <h3 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "1. व्यापारिक प्रतिष्ठान एवं संचालक विवरण" : "1. Business & Owner Profile"}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "व्यापार / कंपनी / फर्म का नाम *" : "Business / Firm Name *"}
                  </label>
                  <input
                    type="text"
                    name="businessName"
                    required
                    value={formData.businessName}
                    onChange={handleChange}
                    placeholder="e.g. Aggarwal Steel & Tubes / Garg Traders"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "संचालक / स्वामी का नाम *" : "Owner / Proprietor Name *"}
                  </label>
                  <input
                    type="text"
                    name="ownerName"
                    required
                    value={formData.ownerName}
                    onChange={handleChange}
                    placeholder="e.g. Shri Suresh Jindal"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "व्यापार श्रेणी (Business Category) *" : "Business Category *"}
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  >
                    {BUSINESS_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "उप-उद्योग / उत्पाद प्रकार" : "Industry / Product Sub-type"}
                  </label>
                  <input
                    type="text"
                    name="industry"
                    value={formData.industry}
                    onChange={handleChange}
                    placeholder="e.g. Iron & Steel, Cotton Fabric, Industrial Valves, Solar"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "स्थापना वर्ष" : "Year of Establishment"}
                  </label>
                  <input
                    type="text"
                    name="yearEstablished"
                    value={formData.yearEstablished}
                    onChange={handleChange}
                    placeholder="e.g. 2012"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "GSTIN / रजिस्ट्रेशन (वैकल्पिक)" : "GSTIN Number (Optional)"}
                  </label>
                  <input
                    type="text"
                    name="gstin"
                    maxLength={15}
                    value={formData.gstin}
                    onChange={handleChange}
                    placeholder="06AAAAA0000A1Z5"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "वार्षिक टर्नओवर दायरा" : "Annual Turnover"}
                  </label>
                  <select
                    name="turnoverRange"
                    value={formData.turnoverRange}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  >
                    <option value="Under ₹50 Lakh">Under ₹50 Lakh (₹50 लाख तक)</option>
                    <option value="₹50 Lakh - ₹2 Crore">₹50 Lakh - ₹2 Crore (₹50 लाख - ₹2 करोड़)</option>
                    <option value="₹2 Crore - ₹10 Crore">₹2 Crore - ₹10 Crore (₹2 करोड़ - ₹10 करोड़)</option>
                    <option value="₹10 Crore - ₹50 Crore">₹10 Crore - ₹50 Crore (₹10 करोड़ - ₹50 करोड़)</option>
                    <option value="₹50 Crore+">₹50 Crore+ (₹50 करोड़ से अधिक)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* SECTION 2: CONTACT & ADDRESS */}
            <div className="space-y-4 pt-4 border-t border-[#E8DFD3]">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2 text-[#7F160C]">
                <MapPin className="w-5 h-5 shrink-0" />
                <h3 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "2. पता एवं संपर्क विवरण" : "2. Location & Contact Details"}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "मोबाइल नंबर (WhatsApp) *" : "Mobile (WhatsApp) *"}
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    maxLength={10}
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="98123XXXXX"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "वैकल्पिक / ऑफिस फोन" : "Office / Alternate Phone"}
                  </label>
                  <input
                    type="tel"
                    name="alternatePhone"
                    value={formData.alternatePhone}
                    onChange={handleChange}
                    placeholder="01662-XXXXXX"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "ईमेल पता *" : "Email Address *"}
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="contact@company.com"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "शहर (City) *" : "City *"}
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Panipat / Karnal / Hisar"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "राज्य (State) *" : "State *"}
                  </label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="e.g. Haryana"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "पिन कोड" : "Pincode"}
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    maxLength={6}
                    value={formData.pincode}
                    onChange={handleChange}
                    placeholder="e.g. 132103"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "कार्यालय / फैक्ट्री का पूरा पता" : "Office / Factory Full Address"}
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="e.g. Plot No. 45, Industrial Area Phase 2"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "वेबसाइट लिंक (यदि हो)" : "Website URL (Optional)"}
                  </label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    placeholder="https://www.company.com"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 3: PRODUCTS & COLLABORATION */}
            <div className="space-y-4 pt-4 border-t border-[#E8DFD3]">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2 text-[#7F160C]">
                <FileText className="w-5 h-5 shrink-0" />
                <h3 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "3. उत्पाद, सेवाएं एवं व्यापारिक आवश्यकताएं" : "3. Offerings & Collaboration"}
                </h3>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {lang === "hi" ? "व्यापार विवरण / उत्पाद विवरण *" : "Business Overview & Products / Services *"}
                </label>
                <textarea
                  name="description"
                  required
                  rows={3}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder={
                    lang === "hi"
                      ? "आपकी फर्म क्या उत्पाद बनाती या बेचती है, उसकी क्षमता और मुख्य विशेषता बताएं..."
                      : "Describe your products, manufacturing capacity, and service specialties..."
                  }
                  className="w-full p-3 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "हम क्या उपलब्ध करा सकते हैं (Offerings)" : "What We Can Offer / Supply"}
                  </label>
                  <textarea
                    name="offerings"
                    rows={2}
                    value={formData.offerings}
                    onChange={handleChange}
                    placeholder={
                      lang === "hi"
                        ? "जैसे: थोक आपूर्ति, OEM निर्माण, डीलरशिप, विशेष छूट..."
                        : "e.g. Bulk supply, OEM manufacturing, exclusive dealership..."
                    }
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "हमें क्या सहयोग / आवश्यकता है (Requirements)" : "What We Are Looking For / Requirements"}
                  </label>
                  <textarea
                    name="requirements"
                    rows={2}
                    value={formData.requirements}
                    onChange={handleChange}
                    placeholder={
                      lang === "hi"
                        ? "जैसे: नए वितरक (Distributors), B2B ग्राहक, रॉ मैटीरियल सप्लायर्स..."
                        : "e.g. New distributors, B2B enterprise clients, raw material vendors..."
                    }
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none resize-none"
                  />
                </div>
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-2xl bg-[#7F160C] hover:bg-[#681109] text-white font-bold text-base shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>{lang === "hi" ? "विवरण पंजीकृत हो रहा है..." : "Registering Business..."}</span>
                  </>
                ) : (
                  <>
                    <HeartHandshake className="w-5 h-5" />
                    <span>{lang === "hi" ? "व्यापार विवरण पंजीकृत करें" : "Register Business Listing"}</span>
                  </>
                )}
              </button>
              <p className="text-center text-xs text-gray-500 mt-3">
                🤝 {lang === "hi" ? "वैश्य समाज व्यापार संवर्धन अभियान — एक दूसरे का सहयोग, समाज का विकास।" : "Mutual trade empowerment for the Vaish business community."}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

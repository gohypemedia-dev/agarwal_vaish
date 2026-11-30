"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  Loader2,
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  GraduationCap,
  FileText,
  Building2,
  MessageCircle,
  Upload,
  Trash2,
  Paperclip,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import HeadingDivider from "@/components/HeadingDivider";
import { VAISH_GOTRAS, JOB_EXPERIENCE_LEVELS, JOB_TYPES } from "@/lib/initiatives-config";

export default function JobInitiativePage() {
  const { lang } = useApp();

  const [formData, setFormData] = useState({
    fullName: "",
    gender: "Male",
    dob: "",
    phone: "",
    alternatePhone: "",
    email: "",
    city: "",
    state: "Haryana",
    nativePlace: "",
    gotra: "Garg",
    education: "",
    specialization: "",
    skills: "",
    experienceYears: "0",
    currentCompany: "",
    currentDesignation: "",
    currentCtc: "",
    expectedCtc: "",
    preferredJobType: "FULL_TIME",
    preferredRoles: "",
    preferredCities: "",
    resumeUrl: "",
    resumeFileName: "",
    bio: "",
  });

  const [isProcessingResume, setIsProcessingResume] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleResumeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];

    if (file.size > 8 * 1024 * 1024) {
      alert(lang === "hi" ? "कृपया 8MB से कम आकार की फाइल चुनें।" : "Please choose a file under 8MB.");
      return;
    }

    try {
      setIsProcessingResume(true);
      const reader = new FileReader();
      reader.onload = () => {
        setFormData((prev) => ({
          ...prev,
          resumeUrl: reader.result as string,
          resumeFileName: file.name,
        }));
        setIsProcessingResume(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("Resume file error:", err);
      setIsProcessingResume(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!formData.fullName.trim()) {
      setErrorMessage(lang === "hi" ? "कृपया पूरा नाम दर्ज करें।" : "Please enter full name.");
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
    if (!formData.education.trim()) {
      setErrorMessage(
        lang === "hi" ? "कृपया उच्चतम शिक्षा दर्ज करें।" : "Please enter highest qualification."
      );
      return;
    }
    if (!formData.skills.trim()) {
      setErrorMessage(
        lang === "hi" ? "कृपया अपने मुख्य कौशल (Skills) दर्ज करें।" : "Please enter key skills."
      );
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/initiatives/job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Submission failed");
      }

      setSubmittedAppId(data.applicationId);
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
            {lang === "hi" ? "रोजगार सहायता आवेदन पत्र" : "Job Seeker Registration"}
          </h1>
          <HeadingDivider className="mt-2" />
          <p className="text-xs sm:text-sm text-gray-600 max-w-2xl mx-auto">
            {lang === "hi"
              ? "अग्रवाल वैश्य विकास संगठन हरियाणा द्वारा समाज के युवाओं को विभिन्न कॉर्पोरेट, व्यापारिक प्रतिष्ठानों व उद्योगों में रोजगार के अवसर उपलब्ध कराने हेतु यह मंच प्रारंभ किया गया है।"
              : "Connecting skilled youth of the Vaish Samaj with leading corporate enterprises, trade businesses, and industries across Haryana and Delhi NCR."}
          </p>
        </div>

        {/* SUCCESS CARD */}
        {submittedAppId ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border-2 border-emerald-400 shadow-xl text-center space-y-6 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h2 className="font-serif font-bold text-2xl text-emerald-900">
                {lang === "hi" ? "रोजगार आवेदन सफलतापूर्वक प्राप्त हुआ!" : "Job Application Submitted!"}
              </h2>
              <p className="text-sm text-gray-600 max-w-md mx-auto">
                {lang === "hi"
                  ? "आपकी प्रोफाइल संगठन के रोजगार प्रकोष्ठ (Employment Wing) के पास दर्ज हो गई है। योग्यतानुसार रिक्तियों के आधार पर आपसे संपर्क किया जाएगा।"
                  : "Your candidate profile has been registered with the Sangathan Employment Wing. You will be contacted as matching vacancies arise."}
              </p>
            </div>

            <div className="p-4 bg-[#FFF9F2] rounded-2xl border border-[#E8DFD3] inline-block max-w-sm w-full">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                {lang === "hi" ? "आपकी आवेदन संदर्भ आईडी" : "Application Reference ID"}
              </span>
              <span className="font-mono text-xl font-bold text-[#7F160C] block mt-1">
                {submittedAppId}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <a
                href={`https://wa.me/919416035000?text=${encodeURIComponent(
                  `नमस्ते, मैंने रोजगार प्रकोष्ठ में आवेदन किया है। मेरी रेफरेंस आईडी: ${submittedAppId}`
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
                  setSubmittedAppId(null);
                  setFormData({
                    fullName: "",
                    gender: "Male",
                    dob: "",
                    phone: "",
                    alternatePhone: "",
                    email: "",
                    city: "",
                    state: "Haryana",
                    nativePlace: "",
                    gotra: "Garg (गर्ग)",
                    education: "",
                    specialization: "",
                    skills: "",
                    experienceYears: "0",
                    currentCompany: "",
                    currentDesignation: "",
                    currentCtc: "",
                    expectedCtc: "",
                    preferredJobType: "FULL_TIME",
                    preferredRoles: "",
                    preferredCities: "",
                    resumeUrl: "",
                    resumeFileName: "",
                    bio: "",
                  });
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm transition-all cursor-pointer"
              >
                {lang === "hi" ? "एक और आवेदन दर्ज करें" : "Submit Another Application"}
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

            {/* SECTION 1: PERSONAL DETAILS */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2 text-[#7F160C]">
                <GraduationCap className="w-5 h-5 shrink-0" />
                <h3 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "1. व्यक्तिगत एवं संपर्क जानकारी" : "1. Personal Information"}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "आवेदक का पूरा नाम *" : "Full Name *"}
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Vikas Bansal"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "लिंग (Gender)" : "Gender"}
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  >
                    <option value="Male">पुरुष (Male)</option>
                    <option value="Female">महिला (Female)</option>
                    <option value="Other">अन्य (Other)</option>
                  </select>
                </div>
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
                    {lang === "hi" ? "ईमेल पता *" : "Email Address *"}
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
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
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  >
                    {VAISH_GOTRAS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "वर्तमान शहर (City) *" : "Current City *"}
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Gurugram / Panipat"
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
                    {lang === "hi" ? "मूल जिला / स्थान" : "Native Place / District"}
                  </label>
                  <input
                    type="text"
                    name="nativePlace"
                    value={formData.nativePlace}
                    onChange={handleChange}
                    placeholder="e.g. Bhiwani / Rohtak"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2: EDUCATION & SKILLS */}
            <div className="space-y-4 pt-4 border-t border-[#E8DFD3]">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2 text-[#7F160C]">
                <FileText className="w-5 h-5 shrink-0" />
                <h3 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "2. शैक्षिक योग्यता एवं कौशल" : "2. Qualifications & Skills"}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "उच्चतम शिक्षा / डिग्री *" : "Highest Degree / Qualification *"}
                  </label>
                  <input
                    type="text"
                    name="education"
                    required
                    value={formData.education}
                    onChange={handleChange}
                    placeholder="e.g. B.Tech / MBA / B.Com / MCA / Diploma"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "विशेषज्ञता / स्ट्रीम (Stream)" : "Specialization / Stream"}
                  </label>
                  <input
                    type="text"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    placeholder="e.g. Computer Science / Finance / Marketing / Mechanical"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {lang === "hi" ? "मुख्य कौशल (Key Skills) *" : "Key Skills (comma separated) *"}
                </label>
                <input
                  type="text"
                  name="skills"
                  required
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="e.g. Tally, GST, Accounting, React.js, Sales & Marketing, AutoCAD, Operations"
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                />
              </div>
            </div>

            {/* SECTION 3: WORK EXPERIENCE & PREFERENCES */}
            <div className="space-y-4 pt-4 border-t border-[#E8DFD3]">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2 text-[#7F160C]">
                <Building2 className="w-5 h-5 shrink-0" />
                <h3 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "3. कार्य अनुभव एवं नौकरी की प्राथमिकताएं" : "3. Experience & Preferences"}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "अनुभव वर्ष *" : "Experience Level *"}
                  </label>
                  <select
                    name="experienceYears"
                    value={formData.experienceYears}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  >
                    {JOB_EXPERIENCE_LEVELS.map((exp) => (
                      <option key={exp.value} value={exp.value}>
                        {exp.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "वर्तमान कंपनी (यदि हो)" : "Current Company (if any)"}
                  </label>
                  <input
                    type="text"
                    name="currentCompany"
                    value={formData.currentCompany}
                    onChange={handleChange}
                    placeholder="e.g. ABC Pvt Ltd / None"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "वर्तमान पद (Designation)" : "Current Designation"}
                  </label>
                  <input
                    type="text"
                    name="currentDesignation"
                    value={formData.currentDesignation}
                    onChange={handleChange}
                    placeholder="e.g. Accountant / Executive"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "पसंदीदा नौकरी प्रकार" : "Preferred Job Type"}
                  </label>
                  <select
                    name="preferredJobType"
                    value={formData.preferredJobType}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  >
                    {JOB_TYPES.map((jt) => (
                      <option key={jt.value} value={jt.value}>
                        {jt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "अपेक्षित वेतन (Expected CTC)" : "Expected Salary / CTC"}
                  </label>
                  <input
                    type="text"
                    name="expectedCtc"
                    value={formData.expectedCtc}
                    onChange={handleChange}
                    placeholder="e.g. ₹3 - 5 LPA / ₹25,000 pm"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "पसंदीदा कार्य स्थल / शहर" : "Preferred Cities / Locations"}
                  </label>
                  <input
                    type="text"
                    name="preferredCities"
                    value={formData.preferredCities}
                    onChange={handleChange}
                    placeholder="e.g. Delhi NCR, Hisar, Rohtak"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>

              {/* RESUME UPLOAD SECTION */}
              <div className="space-y-2 p-4 rounded-2xl bg-[#FFFDF9] border border-[#E8DFD3]">
                <label className="block text-xs font-bold text-gray-800">
                  {lang === "hi" ? "रिज्यूमे / CV अपलोड करें (PDF, DOCX, Image) *" : "Upload Resume / CV (PDF, DOCX, Image)"}
                </label>

                {formData.resumeFileName ? (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="flex items-center gap-2 min-w-0">
                      <Paperclip className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="font-semibold text-xs text-emerald-950 truncate">
                        {formData.resumeFileName}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
                        {lang === "hi" ? "फाइल संलग्न है" : "Attached"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, resumeUrl: "", resumeFileName: "" }))
                      }
                      className="p-1 rounded-lg text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
                      title="Remove file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label
                    className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-[#7F160C]/40 hover:border-[#7F160C] bg-white hover:bg-[#FAF3EA] transition-all cursor-pointer ${
                      isProcessingResume ? "opacity-50 pointer-events-none" : ""
                    }`}
                  >
                    {isProcessingResume ? (
                      <Loader2 className="w-5 h-5 animate-spin text-[#7F160C]" />
                    ) : (
                      <Upload className="w-5 h-5 text-[#7F160C]" />
                    )}
                    <span className="text-xs font-bold text-[#7F160C]">
                      {isProcessingResume
                        ? (lang === "hi" ? "फाइल प्रोसेस हो रही है..." : "Processing file...")
                        : (lang === "hi" ? "फाइल चुनें (Choose PDF / DOCX / Image)" : "Choose Resume File (PDF / DOCX)")}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,image/*"
                      onChange={handleResumeFile}
                      disabled={isProcessingResume}
                      className="hidden"
                    />
                  </label>
                )}

                <div className="pt-2">
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                    {lang === "hi" ? "अथवा Google Drive / LinkedIn लिंक दें:" : "OR Paste Google Drive / LinkedIn Link:"}
                  </span>
                  <input
                    type="url"
                    name="resumeUrl"
                    value={formData.resumeFileName ? "" : formData.resumeUrl}
                    disabled={Boolean(formData.resumeFileName)}
                    onChange={handleChange}
                    placeholder="https://drive.google.com/... or LinkedIn profile URL"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none disabled:bg-gray-100 disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {lang === "hi" ? "संक्षिप्त परिचय / कैरियर लक्ष्य" : "Brief Bio / Career Summary"}
                </label>
                <textarea
                  name="bio"
                  rows={3}
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder={
                    lang === "hi"
                      ? "अपने अनुभव, क्षमता और किस तरह की नौकरी खोज रहे हैं, उसका संक्षिप्त विवरण दें..."
                      : "Briefly describe your expertise, career aspirations and preferred opportunities..."
                  }
                  className="w-full p-3 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none resize-none"
                />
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
                    <span>{lang === "hi" ? "आवेदन जमा हो रहा है..." : "Submitting Application..."}</span>
                  </>
                ) : (
                  <>
                    <Briefcase className="w-5 h-5" />
                    <span>{lang === "hi" ? "रोजगार आवेदन दर्ज करें" : "Submit Job Application"}</span>
                  </>
                )}
              </button>
              <p className="text-center text-xs text-gray-500 mt-3">
                💼 {lang === "hi" ? "यह सेवा समाज के युवाओं के लिए पूर्णतः निःशुल्क है।" : "Free career placement facilitation for Vaish community members."}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

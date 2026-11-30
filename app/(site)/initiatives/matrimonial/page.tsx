"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  Heart,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Briefcase,
  GraduationCap,
  Sparkles,
  MessageCircle,
  Camera,
  Image as ImageIcon,
  Trash2,
  Upload,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import HeadingDivider from "@/components/HeadingDivider";
import { VAISH_GOTRAS, HARYANA_DISTRICTS } from "@/lib/initiatives-config";

export default function MatrimonialPage() {
  const { lang } = useApp();

  const [formData, setFormData] = useState({
    profileFor: "SELF",
    fullName: "",
    gender: "MALE",
    dob: "",
    age: "",
    height: "5'6\"",
    gotra: "Garg",
    motherGotra: "",
    maritalStatus: "NEVER_MARRIED",
    manglik: "NO",
    education: "",
    occupation: "",
    employedIn: "Private Sector",
    annualIncome: "",
    fatherName: "",
    fatherOccupation: "",
    motherName: "",
    motherOccupation: "",
    familyType: "Nuclear",
    siblings: "",
    city: "",
    state: "Haryana",
    nativePlace: "",
    phone: "",
    alternatePhone: "",
    email: "",
    partnerExpectations: "",
    photoUrl: "",
  });

  const [photos, setPhotos] = useState<string[]>([]);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedProfileId, setSubmittedProfileId] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];

    if (photos.length >= 3) {
      alert(lang === "hi" ? "अधिकतम 3 फोटो अपलोड कर सकते हैं।" : "You can upload up to 3 photos.");
      return;
    }

    try {
      setIsUploadingPhoto(true);
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 800;
          let w = img.width;
          let h = img.height;
          if (w > h) {
            if (w > maxDim) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            }
          } else {
            if (h > maxDim) {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
            setPhotos((prev) => [...prev, dataUrl].slice(0, 3));
          }
          setIsUploadingPhoto(false);
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("Photo process error:", err);
      setIsUploadingPhoto(false);
    }
  };

  const removePhoto = (idx: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!formData.fullName.trim()) {
      setErrorMessage(lang === "hi" ? "कृपया नाम दर्ज करें।" : "Please enter full name.");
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
      setErrorMessage(lang === "hi" ? "कृपया शहर का नाम दर्ज करें।" : "Please enter city.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/initiatives/matrimonial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          photos,
          photoUrl: photos[0] || formData.photoUrl || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Submission failed");
      }

      setSubmittedProfileId(data.profileId);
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
            {lang === "hi" ? "वैवाहिक विवरण पंजीकरण" : "Matrimonial Profile Registration"}
          </h1>
          <HeadingDivider className="mt-2" />
          <p className="text-xs sm:text-sm text-gray-600 max-w-2xl mx-auto">
            {lang === "hi"
              ? "अग्रवाल वैश्य विकास संगठन द्वारा समाज के सुयोग्य युवक-युवतियों के लिए निःशुल्क व विश्वसनीय वैवाहिक मंच। आपकी जानकारी पूर्णतः सुरक्षित एवं केवल वैश्य परिवारों से समन्वय हेतु उपयोग की जाएगी।"
              : "A dedicated community matrimonial initiative by Aggarwal Vaish Vikas Sangathan. Your details are securely reviewed by our matrimonial committee to help connect suitable Vaish families."}
          </p>
        </div>

        {/* SUCCESS CARD */}
        {submittedProfileId ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border-2 border-emerald-400 shadow-xl text-center space-y-6 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h2 className="font-serif font-bold text-2xl text-emerald-900">
                {lang === "hi" ? "वैवाहिक विवरण सफलतापूर्वक दर्ज हो गया!" : "Matrimonial Profile Registered!"}
              </h2>
              <p className="text-sm text-gray-600 max-w-md mx-auto">
                {lang === "hi"
                  ? "आपका विवरण संगठन के वैवाहिक प्रकोष्ठ (Matrimonial Committee) के पास सुरक्षित रूप से प्राप्त हो गया है। हमारी टीम शीघ्र आपसे संपर्क करेगी।"
                  : "Your matrimonial profile has been received by the Sangathan Matrimonial Committee. Our team will review and contact you."}
              </p>
            </div>

            <div className="p-4 bg-[#FFF9F2] rounded-2xl border border-[#E8DFD3] inline-block max-w-sm w-full">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                {lang === "hi" ? "आपकी प्रोफाइल संदर्भ आईडी" : "Profile Reference ID"}
              </span>
              <span className="font-mono text-xl font-bold text-[#7F160C] block mt-1">
                {submittedProfileId}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <a
                href={`https://wa.me/919416035000?text=${encodeURIComponent(
                  `नमस्ते, मैंने वैवाहिक प्रकोष्ठ में प्रोफाइल पंजीकृत की है। मेरी रेफरेंस आईडी: ${submittedProfileId}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{lang === "hi" ? "WhatsApp पर कार्यालय को सूचित करें" : "Share on WhatsApp"}</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmittedProfileId(null);
                  setPhotos([]);
                  setFormData({
                    profileFor: "SELF",
                    fullName: "",
                    gender: "MALE",
                    dob: "",
                    age: "",
                    height: "5'6\"",
                    gotra: "Garg (गर्ग)",
                    motherGotra: "",
                    maritalStatus: "NEVER_MARRIED",
                    manglik: "NO",
                    education: "",
                    occupation: "",
                    employedIn: "Private Sector",
                    annualIncome: "",
                    fatherName: "",
                    fatherOccupation: "",
                    motherName: "",
                    motherOccupation: "",
                    familyType: "Nuclear",
                    siblings: "",
                    city: "",
                    state: "Haryana",
                    nativePlace: "",
                    phone: "",
                    alternatePhone: "",
                    email: "",
                    partnerExpectations: "",
                    photoUrl: "",
                  });
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm transition-all cursor-pointer"
              >
                {lang === "hi" ? "एक और प्रोफाइल दर्ज करें" : "Submit Another Profile"}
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

            {/* SECTION 1: PROFILE BASIC INFO */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2 text-[#7F160C]">
                <Users className="w-5 h-5 shrink-0" />
                <h3 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "1. सामान्य एवं व्यक्तिगत विवरण" : "1. Personal & Basic Details"}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "प्रोफाइल किसके लिए है? *" : "Profile For *"}
                  </label>
                  <select
                    name="profileFor"
                    value={formData.profileFor}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  >
                    <option value="SELF">{lang === "hi" ? "स्वयं (Self)" : "Self"}</option>
                    <option value="SON">{lang === "hi" ? "सुपुत्र (Son)" : "Son"}</option>
                    <option value="DAUGHTER">{lang === "hi" ? "सुपुत्री (Daughter)" : "Daughter"}</option>
                    <option value="BROTHER">{lang === "hi" ? "भाई (Brother)" : "Brother"}</option>
                    <option value="SISTER">{lang === "hi" ? "बहन (Sister)" : "Sister"}</option>
                    <option value="RELATIVE">{lang === "hi" ? "रिश्तेदार (Relative)" : "Relative"}</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "प्रत्याशी का पूरा नाम *" : "Candidate Full Name *"}
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Rahul Garg"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "लिंग (Gender) *" : "Gender *"}
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  >
                    <option value="MALE">{lang === "hi" ? "वर (Male)" : "Male (Groom)"}</option>
                    <option value="FEMALE">{lang === "hi" ? "वधु (Female)" : "Female (Bride)"}</option>
                  </select>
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
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "आयु (Age)" : "Age"}
                  </label>
                  <input
                    type="number"
                    name="age"
                    min="18"
                    max="75"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="e.g. 26"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "ऊंचाई (Height)" : "Height"}
                  </label>
                  <input
                    type="text"
                    name="height"
                    value={formData.height}
                    onChange={handleChange}
                    placeholder="e.g. 5'7&quot;"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "स्वयं का गोत्र *" : "Gotra (Self) *"}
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

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "ननिहाल गोत्र" : "Mother's Gotra"}
                  </label>
                  <input
                    type="text"
                    name="motherGotra"
                    value={formData.motherGotra}
                    onChange={handleChange}
                    placeholder="e.g. Bansal"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "मांगलिक स्थिति" : "Manglik Status"}
                  </label>
                  <select
                    name="manglik"
                    value={formData.manglik}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  >
                    <option value="NO">{lang === "hi" ? "मांगलिक नहीं (No)" : "No"}</option>
                    <option value="YES">{lang === "hi" ? "मांगलिक (Yes)" : "Yes"}</option>
                    <option value="ANSHIK">{lang === "hi" ? "आंशिक मांगलिक (Anshik)" : "Anshik"}</option>
                    <option value="DONT_KNOW">{lang === "hi" ? "ज्ञात नहीं (Don't Know)" : "Don't Know"}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "वैवाहिक स्थिति" : "Marital Status"}
                  </label>
                  <select
                    name="maritalStatus"
                    value={formData.maritalStatus}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  >
                    <option value="NEVER_MARRIED">{lang === "hi" ? "अविवाहित (Never Married)" : "Never Married"}</option>
                    <option value="DIVORCED">{lang === "hi" ? "तलाकशुदा (Divorced)" : "Divorced"}</option>
                    <option value="WIDOWED">{lang === "hi" ? "विधुर / विधवा (Widowed)" : "Widowed"}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* SECTION 2: EDUCATION & OCCUPATION */}
            <div className="space-y-4 pt-4 border-t border-[#E8DFD3]">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2 text-[#7F160C]">
                <GraduationCap className="w-5 h-5 shrink-0" />
                <h3 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "2. शिक्षा एवं व्यवसाय विवरण" : "2. Education & Career"}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "उच्चतम शिक्षा / डिग्री *" : "Highest Education *"}
                  </label>
                  <input
                    type="text"
                    name="education"
                    value={formData.education}
                    onChange={handleChange}
                    placeholder="e.g. B.Tech (CS) / MBA / CA / MBBS"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "कार्यरत क्षेत्र (Employed In)" : "Employed In"}
                  </label>
                  <select
                    name="employedIn"
                    value={formData.employedIn}
                    onChange={handleChange}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  >
                    <option value="Private Sector">Private Sector / कॉर्पोरेट</option>
                    <option value="Government / PSU">Government / PSU / सरकारी</option>
                    <option value="Business / Entrepreneur">Own Business / व्यापार</option>
                    <option value="Self Employed / Professional">Professional / CA / Lawyer / Doctor</option>
                    <option value="Not Working">Not Working</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "पद / व्यवसाय विवरण" : "Occupation / Role"}
                  </label>
                  <input
                    type="text"
                    name="occupation"
                    value={formData.occupation}
                    onChange={handleChange}
                    placeholder="e.g. Senior Software Engineer at Tech Corp / Retail Business"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "वार्षिक आय (Annual Income)" : "Annual Income"}
                  </label>
                  <input
                    type="text"
                    name="annualIncome"
                    value={formData.annualIncome}
                    onChange={handleChange}
                    placeholder="e.g. ₹12 - 15 Lakh per annum"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 3: FAMILY DETAILS */}
            <div className="space-y-4 pt-4 border-t border-[#E8DFD3]">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2 text-[#7F160C]">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <h3 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "3. पारिवारिक पृष्ठभूमि" : "3. Family Details"}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "पिता का नाम" : "Father's Name"}
                  </label>
                  <input
                    type="text"
                    name="fatherName"
                    value={formData.fatherName}
                    onChange={handleChange}
                    placeholder="e.g. Shri Ramesh Garg"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "पिता का व्यवसाय" : "Father's Occupation"}
                  </label>
                  <input
                    type="text"
                    name="fatherOccupation"
                    value={formData.fatherOccupation}
                    onChange={handleChange}
                    placeholder="e.g. Businessman / Govt Officer"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "माता का नाम व व्यवसाय" : "Mother's Name & Occupation"}
                  </label>
                  <input
                    type="text"
                    name="motherName"
                    value={formData.motherName}
                    onChange={handleChange}
                    placeholder="e.g. Smt. Sunita Garg (Homemaker)"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "भाई-बहन (Siblings)" : "Siblings"}
                  </label>
                  <input
                    type="text"
                    name="siblings"
                    value={formData.siblings}
                    onChange={handleChange}
                    placeholder="e.g. 1 Brother (Married), 1 Sister"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "मूल निवास (Native Place)" : "Native Place"}
                  </label>
                  <input
                    type="text"
                    name="nativePlace"
                    value={formData.nativePlace}
                    onChange={handleChange}
                    placeholder="e.g. Bhiwani, Haryana"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 4: LOCATION & CONTACT */}
            <div className="space-y-4 pt-4 border-t border-[#E8DFD3]">
              <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-2 text-[#7F160C]">
                <MapPin className="w-5 h-5 shrink-0" />
                <h3 className="font-serif font-bold text-lg text-gray-900">
                  {lang === "hi" ? "4. निवास एवं संपर्क विवरण" : "4. Contact & Location"}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    placeholder="e.g. Hisar / Gurugram"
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "मुख्य संपर्क नंबर (WhatsApp) *" : "Primary Mobile (WhatsApp) *"}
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
                    {lang === "hi" ? "वैकल्पिक नंबर (Alternate Phone)" : "Alternate Phone"}
                  </label>
                  <input
                    type="tel"
                    name="alternatePhone"
                    maxLength={10}
                    value={formData.alternatePhone}
                    onChange={handleChange}
                    placeholder="Optional"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    {lang === "hi" ? "ईमेल (Email Address)" : "Email Address"}
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {lang === "hi" ? "जीवनसाथी अपेक्षाएं (Partner Preferences)" : "Partner Preferences / Expectations"}
                </label>
                <textarea
                  name="partnerExpectations"
                  rows={3}
                  value={formData.partnerExpectations}
                  onChange={handleChange}
                  placeholder={
                    lang === "hi"
                      ? "जैसे: सुशिक्षित, संस्कारी, शाकाहारी, सेवाभावी जीवनसाथी..."
                      : "e.g. Well-educated, family-oriented, vegetarian..."
                  }
                  className="w-full p-3 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none resize-none"
                />
              </div>
            </div>

            {/* SECTION 5: CANDIDATE PHOTOS (2-3 PHOTOS) */}
            <div className="space-y-4 pt-4 border-t border-[#E8DFD3]">
              <div className="flex items-center justify-between border-b border-[#E8DFD3] pb-2 text-[#7F160C]">
                <div className="flex items-center gap-2">
                  <Camera className="w-5 h-5 shrink-0" />
                  <h3 className="font-serif font-bold text-lg text-gray-900">
                    {lang === "hi" ? "5. प्रत्याशी के 2-3 फोटो (Upload Photos)" : "5. Candidate Photographs (2-3 Photos)"}
                  </h3>
                </div>
                <span className="text-xs font-bold text-[#7F160C] bg-[#FAF3EA] px-2.5 py-0.5 rounded-full border border-[#E8DFD3]">
                  {photos.length} / 3 {lang === "hi" ? "अपलोड" : "Uploaded"}
                </span>
              </div>

              <p className="text-xs text-gray-600">
                {lang === "hi"
                  ? "कृपया प्रत्याशी की 2 या 3 स्पष्ट व हालिया तस्वीरें अपलोड करें (जैसे: 1 मुख्य क्लोज़-अप/पासपोर्ट, 1 पूर्ण कद/पारंपरिक, 1 अन्य)।"
                  : "Please upload 2 to 3 clear, recent photographs of the candidate (e.g. Main portrait/close-up, full-length, traditional/casual)."}
              </p>

              {/* Photos Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {photos.map((photo, i) => (
                  <div
                    key={i}
                    className="relative group rounded-2xl overflow-hidden border-2 border-[#7F160C]/40 bg-gray-50 shadow-xs aspect-3/4 flex flex-col justify-between"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo}
                      alt={`Candidate Photo ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      {i === 0 ? (lang === "hi" ? "फोटो 1 (मुख्य)" : "Photo 1 (Main)") : `Photo ${i + 1}`}
                    </div>
                    <button
                      type="button"
                      onClick={() => removePhoto(i)}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-red-600/90 text-white hover:bg-red-700 shadow-sm transition-transform cursor-pointer"
                      title="Remove Photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {/* Upload Button Slot */}
                {photos.length < 3 && (
                  <label
                    className={`rounded-2xl border-2 border-dashed border-[#7F160C]/50 hover:border-[#7F160C] bg-[#FFFDF9] hover:bg-[#FFF9F2] p-6 flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-all aspect-3/4 shadow-2xs ${
                      isUploadingPhoto ? "opacity-50 pointer-events-none" : ""
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-[#FAF3EA] text-[#7F160C] flex items-center justify-center shadow-inner">
                      {isUploadingPhoto ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                      ) : (
                        <Upload className="w-6 h-6" />
                      )}
                    </div>
                    <span className="text-xs font-bold text-gray-800">
                      {isUploadingPhoto
                        ? (lang === "hi" ? "प्रोसेस हो रहा है..." : "Processing...")
                        : (lang === "hi" ? `+ फोटो ${photos.length + 1} जोड़ें` : `+ Add Photo ${photos.length + 1}`)}
                    </span>
                    <span className="text-[10px] text-gray-500 max-w-[150px]">
                      {lang === "hi" ? "JPG / PNG (अधिकतम 3)" : "JPG, PNG up to 3"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploadingPhoto}
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                )}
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
                    <span>{lang === "hi" ? "प्रोफाइल जमा हो रही है..." : "Submitting Profile..."}</span>
                  </>
                ) : (
                  <>
                    <Heart className="w-5 h-5 fill-white" />
                    <span>{lang === "hi" ? "वैवाहिक प्रोफाइल पंजीकृत करें" : "Register Matrimonial Profile"}</span>
                  </>
                )}
              </button>
              <p className="text-center text-xs text-gray-500 mt-3">
                🔒 {lang === "hi" ? "आपकी जानकारी पूर्णतः सुरक्षित है और केवल संगठन के सत्यापन उपरांत उपयोग की जाएगी।" : "Your data is strictly confidential and reviewed by authorized committee only."}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export const BUDGET_YEAR_LABEL = "2027–28";
export const BUDGET_WALLET_TOTAL = 100;
export const BUDGET_CLOSE_MS = new Date("2026-12-26T23:59:59+05:30").getTime();

export function isBudgetSurveyOpen(now: number = Date.now()): boolean {
  return now <= BUDGET_CLOSE_MS;
}

export const BUDGET_ROLES = [
  "Business / व्यापारी",
  "Professional / पेशेवर",
  "Salaried / नौकरीपेशा",
  "Student / विद्यार्थी",
  "Homemaker / गृहिणी",
  "Farmer / किसान",
  "NRI / प्रवासी",
  "Retired / सेवानिवृत्त",
  "Job Seeker / रोजगार तलाश रहे",
] as const;

export type BudgetRole = (typeof BUDGET_ROLES)[number];

export const PRIORITY_SECTORS = [
  "Healthcare — स्वास्थ्य",
  "Education — शिक्षा",
  "Infrastructure & Connectivity — इंफ्रास्ट्रक्चर एवं कनेक्टिविटी",
  "Agriculture & Farmers' Welfare — कृषि एवं किसान कल्याण",
  "Water Resources — जल संसाधन",
  "Energy & Electricity — ऊर्जा एवं बिजली",
  "Employment & Skill Development — रोजगार एवं कौशल विकास",
  "Industry, Business & MSMEs — उद्योग, व्यापार एवं एमएसएमई",
  "Women & Child Development — महिला एवं बाल विकास",
  "Social Welfare & Inclusion — सामाजिक कल्याण एवं समावेशन",
  "Housing & Urban/Rural Development — आवास एवं शहरी/ग्रामीण विकास",
  "Defence & National Security — रक्षा एवं राष्ट्रीय सुरक्षा",
  "Environment & Climate — पर्यावरण एवं जलवायु",
  "Sports, Tourism & Culture — खेल, पर्यटन एवं संस्कृति",
  "Technology & Digital India — प्रौद्योगिकी एवं डिजिटल इंडिया",
] as const;

export const PRIORITY_SECTOR_DESCRIPTIONS: Record<string, string> = {
  "Healthcare — स्वास्थ्य":
    "Healthcare services, hospitals, medical facilities and affordable medicines.",
  "Education — शिक्षा":
    "Quality education, schools, higher education, scholarships and research.",
  "Infrastructure & Connectivity — इंफ्रास्ट्रक्चर एवं कनेक्टिविटी":
    "Roads, highways, railways, public transport, airports and connectivity.",
  "Agriculture & Farmers' Welfare — कृषि एवं किसान कल्याण":
    "Agricultural development, farmer income, subsidies, irrigation and rural farming support.",
  "Water Resources — जल संसाधन":
    "Drinking water, water conservation, irrigation, rivers and groundwater management.",
  "Energy & Electricity — ऊर्जा एवं बिजली":
    "Electricity infrastructure, renewable energy, energy security and affordable power.",
  "Employment & Skill Development — रोजगार एवं कौशल विकास":
    "Job creation, skill training, vocational education and employment opportunities.",
  "Industry, Business & MSMEs — उद्योग, व्यापार एवं एमएसएमई":
    "Industrial development, business growth, MSME support, startups and entrepreneurship.",
  "Women & Child Development — महिला एवं बाल विकास":
    "Women's empowerment, child welfare, nutrition, safety and equal opportunities.",
  "Social Welfare & Inclusion — सामाजिक कल्याण एवं समावेशन":
    "Welfare schemes, support for economically weaker sections, senior citizens, persons with disabilities and disadvantaged communities.",
  "Housing & Urban/Rural Development — आवास एवं शहरी/ग्रामीण विकास":
    "Affordable housing, urban development, rural infrastructure and improving living standards.",
  "Defence & National Security — रक्षा एवं राष्ट्रीय सुरक्षा":
    "Armed forces, defence infrastructure, national security and border protection.",
  "Environment & Climate — पर्यावरण एवं जलवायु":
    "Pollution control, environmental protection, climate action, forests and sustainability.",
  "Sports, Tourism & Culture — खेल, पर्यटन एवं संस्कृति":
    "Sports infrastructure, youth development, tourism, heritage and cultural promotion.",
  "Technology & Digital India — प्रौद्योगिकी एवं डिजिटल इंडिया":
    "Digital infrastructure, innovation, AI, technology adoption, cybersecurity and digital services.",
};

export interface RolePriorityItem {
  title: string;
  description: string;
}

export interface RolePriorityConfig {
  question: string;
  items: RolePriorityItem[];
}

export const ROLE_PRIORITIES: Record<string, RolePriorityConfig> = {
  "Business / व्यापारी": {
    question: "आपके अनुसार बजट में व्यापार एवं उद्योग के लिए किन विषयों को प्राथमिकता मिलनी चाहिए?",
    items: [
      {
        title: "GST Simplification — जीएसटी सरलीकरण",
        description:
          "GST filing, compliance and taxation processes should be made simpler and more business-friendly.",
      },
      {
        title: "Tax Relief — करों में राहत",
        description:
          "Provide tax relief and reduce the financial burden on traders and small businesses.",
      },
      {
        title: "MSME Support — एमएसएमई सहायता",
        description: "Special benefits, schemes and facilities for small and medium enterprises.",
      },
      {
        title: "Affordable Business Loans — सस्ता व्यापारिक ऋण",
        description:
          "Easy access to low-interest loans for businesses, industries and entrepreneurs.",
      },
      {
        title: "Raw Material Price Control — कच्चे माल की कीमतों पर नियंत्रण",
        description: "Measures to control rising raw material costs and support businesses.",
      },
      {
        title: "Employment Opportunities — रोजगार के अवसर",
        description:
          "Create new employment opportunities for youth and women through businesses and industries.",
      },
      {
        title: "Startup & Entrepreneurship — स्टार्टअप एवं स्वरोजगार",
        description:
          "Encourage entrepreneurship, startups and self-employment through financial and policy support.",
      },
      {
        title: "Industrial & MSME Package — उद्योग एवं एमएसएमई पैकेज",
        description:
          "Special packages and incentives for industries, MSMEs and business expansion.",
      },
      {
        title: "Social Security for Traders — व्यापारियों की सामाजिक सुरक्षा",
        description:
          "Health insurance, pension and other social security benefits for traders and business owners.",
      },
      {
        title: "Business Infrastructure — व्यापारिक बुनियादी सुविधाएं",
        description:
          "Better roads, electricity, infrastructure and facilities in commercial areas.",
      },
      {
        title: "Digital Business — डिजिटल व्यापार",
        description:
          "Promote e-commerce, digital businesses and technology adoption among traders.",
      },
      {
        title: "Ease of Doing Business — व्यापारिक प्रक्रियाओं में सरलता",
        description: "Simplify government procedures, licenses, approvals and documentation.",
      },
    ],
  },
  "Professional / पेशेवर": {
    question: "बजट में पेशेवरों के लिए किन विषयों को प्राथमिकता मिलनी चाहिए?",
    items: [
      {
        title: "Professional Tax Relief — पेशेवरों को करों में राहत",
        description:
          "Provide tax relief and simplify taxation for professionals, consultants and independent practitioners.",
      },
      {
        title: "Skill Development — कौशल विकास",
        description:
          "Promote professional training, certifications and skill enhancement to improve career opportunities.",
      },
      {
        title: "Affordable Business Loans — सस्ता व्यावसायिक ऋण",
        description:
          "Provide easy access to affordable loans for professionals starting or expanding their practice or business.",
      },
      {
        title: "Startup & Entrepreneurship — स्टार्टअप एवं उद्यमिता",
        description:
          "Encourage professionals to establish startups, independent practices and entrepreneurial ventures.",
      },
      {
        title: "Employment Opportunities — रोजगार के अवसर",
        description:
          "Create more employment opportunities for qualified professionals across government and private sectors.",
      },
      {
        title: "Digital & Technology Adoption — डिजिटल एवं तकनीकी विकास",
        description:
          "Promote adoption of digital tools, artificial intelligence and modern technology across professional sectors.",
      },
      {
        title: "Professional Infrastructure — पेशेवर बुनियादी सुविधाएं",
        description:
          "Improve access to affordable offices, workspaces, laboratories and other professional infrastructure.",
      },
      {
        title: "Social Security — सामाजिक सुरक्षा",
        description:
          "Provide health insurance, pension and social security benefits for independent professionals.",
      },
      {
        title: "Ease of Professional Practice — पेशेवर कार्य में सरलता",
        description:
          "Simplify registrations, licensing, compliance and government procedures for professionals.",
      },
      {
        title: "Education & Research — शिक्षा एवं अनुसंधान",
        description:
          "Promote higher education, research, innovation and advanced professional learning.",
      },
    ],
  },
  "Salaried / नौकरीपेशा": {
    question: "नौकरीपेशा लोगों के लिए बजट में क्या प्राथमिकताएं होनी चाहिए?",
    items: [
      {
        title: "Income Tax Relief — आयकर में राहत",
        description: "Provide tax relief and increase savings opportunities for salaried individuals.",
      },
      {
        title: "Employment Security — रोजगार सुरक्षा",
        description:
          "Promote policies that improve job security and protect employees from unfair employment practices.",
      },
      {
        title: "Salary & Benefits — वेतन एवं सुविधाएं",
        description: "Encourage better salary structures, allowances and employee benefits.",
      },
      {
        title: "Healthcare — स्वास्थ्य सुविधाएं",
        description:
          "Provide affordable healthcare, better medical facilities and comprehensive health insurance coverage.",
      },
      {
        title: "Pension & Retirement Benefits — पेंशन एवं सेवानिवृत्ति लाभ",
        description:
          "Strengthen pension schemes, retirement savings and financial security for employees.",
      },
      {
        title: "Employment Opportunities — रोजगार के अवसर",
        description: "Create more employment opportunities across government and private sectors.",
      },
      {
        title: "Skill Development — कौशल विकास",
        description:
          "Promote professional training, upskilling and reskilling to improve career growth.",
      },
      {
        title: "Affordable Housing — किफायती आवास",
        description: "Provide affordable housing opportunities and support for salaried families.",
      },
      {
        title: "Work-Life Support — कार्य एवं जीवन संतुलन",
        description:
          "Promote better workplace policies, childcare facilities and support for working families.",
      },
      {
        title: "Inflation Control — महंगाई पर नियंत्रण",
        description:
          "Control rising prices of essential commodities and reduce the financial burden on salaried households.",
      },
    ],
  },
  "Student / विद्यार्थी": {
    question: "विद्यार्थियों के भविष्य के लिए बजट में किन विषयों को प्राथमिकता मिलनी चाहिए?",
    items: [
      {
        title: "Affordable Education — सस्ती शिक्षा",
        description:
          "Make quality education more affordable by reducing tuition fees and other educational expenses.",
      },
      {
        title: "Scholarships & Financial Assistance — छात्रवृत्ति एवं आर्थिक सहायता",
        description:
          "Provide scholarships and financial support to deserving and economically weaker students.",
      },
      {
        title: "Skill Development — कौशल विकास",
        description: "Promote industry-oriented, technical, digital and vocational training for students.",
      },
      {
        title: "Employment & Placement — रोजगार एवं प्लेसमेंट",
        description:
          "Improve campus placements, internship opportunities and employment support for students.",
      },
      {
        title: "Competitive Exam Support — प्रतियोगी परीक्षा सहायता",
        description:
          "Provide affordable coaching, study materials and support for competitive examinations.",
      },
      {
        title: "Education Infrastructure — शिक्षा संबंधी बुनियादी सुविधाएं",
        description:
          "Improve schools, colleges, libraries, laboratories and digital learning infrastructure.",
      },
      {
        title: "Higher Education Support — उच्च शिक्षा सहायता",
        description:
          "Provide financial and institutional support for higher education and advanced studies.",
      },
      {
        title: "Startup & Entrepreneurship — स्टार्टअप एवं उद्यमिता",
        description:
          "Encourage students to pursue entrepreneurship and establish innovative startups.",
      },
      {
        title: "Digital Education — डिजिटल शिक्षा",
        description:
          "Promote access to digital learning tools, technology and online educational resources.",
      },
      {
        title: "Student Welfare — विद्यार्थी कल्याण",
        description:
          "Improve hostel facilities, transportation, mental health support and other student welfare services.",
      },
    ],
  },
  "Homemaker / गृहिणी": {
    question: "महिलाओं एवं परिवारों के लिए बजट में किन विषयों को प्राथमिकता मिलनी चाहिए?",
    items: [
      {
        title: "Inflation Control — महंगाई पर नियंत्रण",
        description:
          "Control the rising prices of essential commodities and reduce household expenses.",
      },
      {
        title: "Healthcare — स्वास्थ्य सुविधाएं",
        description:
          "Provide affordable and accessible healthcare facilities for women and families.",
      },
      {
        title: "Women's Empowerment — महिला सशक्तिकरण",
        description: "Promote financial independence, equal opportunities and empowerment of women.",
      },
      {
        title: "Women Entrepreneurship — महिला उद्यमिता",
        description:
          "Provide financial assistance, training and opportunities for women to start their own businesses.",
      },
      {
        title: "Education — शिक्षा",
        description: "Improve access to quality and affordable education for children.",
      },
      {
        title: "Women's Safety — महिला सुरक्षा",
        description:
          "Strengthen safety measures and create safer public spaces and transportation facilities for women.",
      },
      {
        title: "Employment Opportunities — रोजगार के अवसर",
        description: "Create employment and self-employment opportunities for women.",
      },
      {
        title: "Financial Assistance — आर्थिक सहायता",
        description: "Provide financial support and access to affordable loans for women and families.",
      },
      {
        title: "Nutrition & Child Welfare — पोषण एवं बाल कल्याण",
        description:
          "Improve nutrition programmes, childcare facilities and welfare services for children.",
      },
      {
        title: "Social Security — सामाजिक सुरक्षा",
        description:
          "Strengthen social security schemes, insurance and financial support for women and families.",
      },
    ],
  },
  "Farmer / किसान": {
    question: "किसानों के लिए बजट में किन विषयों को प्राथमिकता मिलनी चाहिए?",
    items: [
      {
        title: "Minimum Support Price (MSP) — न्यूनतम समर्थन मूल्य",
        description:
          "Ensure fair prices for agricultural produce and strengthen the minimum support price system for farmers.",
      },
      {
        title: "Agricultural Income — कृषि आय",
        description:
          "Improve farmers' income through better market prices, income support and agricultural development initiatives.",
      },
      {
        title: "Affordable Agricultural Inputs — सस्ती कृषि सामग्री",
        description:
          "Reduce the cost of fertilizers, seeds, pesticides and other essential agricultural inputs.",
      },
      {
        title: "Irrigation Facilities — सिंचाई सुविधाएं",
        description:
          "Improve irrigation infrastructure, water availability and efficient water management for agriculture.",
      },
      {
        title: "Agricultural Loans — कृषि ऋण",
        description:
          "Provide affordable loans, easier credit access and financial support to farmers.",
      },
      {
        title: "Crop Insurance — फसल बीमा",
        description:
          "Strengthen crop insurance schemes and ensure timely compensation for crop losses.",
      },
      {
        title: "Modern Farming — आधुनिक कृषि",
        description:
          "Promote modern agricultural technology, machinery, research and innovative farming practices.",
      },
      {
        title: "Agricultural Infrastructure — कृषि बुनियादी सुविधाएं",
        description:
          "Improve storage facilities, warehouses, cold chains and agricultural infrastructure.",
      },
      {
        title: "Market Access — बाजार तक पहुंच",
        description:
          "Provide better access to agricultural markets, direct selling opportunities and improved marketing facilities.",
      },
      {
        title: "Dairy & Animal Husbandry — डेयरी एवं पशुपालन",
        description:
          "Promote dairy farming, animal husbandry and other allied agricultural activities.",
      },
      {
        title: "Rural Development — ग्रामीण विकास",
        description:
          "Improve rural roads, electricity, healthcare, education and other essential facilities in villages.",
      },
      {
        title: "Agricultural Diversification — कृषि विविधीकरण",
        description:
          "Encourage farmers to diversify into horticulture, organic farming, food processing and other profitable agricultural activities.",
      },
    ],
  },
  "NRI / प्रवासी": {
    question: "प्रवासी के लिए बजट में किन विषयों को प्राथमिकता मिलनी चाहिए?",
    items: [
      {
        title: "Investment Opportunities — निवेश के अवसर",
        description:
          "Promote attractive investment opportunities for NRIs in businesses, industries and development projects.",
      },
      {
        title: "Ease of Investment — निवेश में सरलता",
        description:
          "Simplify investment procedures, approvals and documentation for NRIs investing in India.",
      },
      {
        title: "NRI Taxation — एनआरआई कर व्यवस्था",
        description: "Simplify taxation rules and provide clarity regarding tax-related matters for NRIs.",
      },
      {
        title: "Property & Asset Protection — संपत्ति एवं परिसंपत्ति सुरक्षा",
        description:
          "Improve property management services and provide better mechanisms for resolving property-related disputes.",
      },
      {
        title: "Business & Entrepreneurship — व्यापार एवं उद्यमिता",
        description:
          "Encourage NRIs to establish businesses, startups and entrepreneurial ventures in India.",
      },
      {
        title: "Banking & Financial Services — बैंकिंग एवं वित्तीय सेवाएं",
        description:
          "Simplify banking procedures, remittance services and financial transactions for NRIs.",
      },
      {
        title: "Employment & Skill Opportunities — रोजगार एवं कौशल अवसर",
        description:
          "Promote international employment opportunities and global skill development programmes for Indian youth.",
      },
      {
        title: "Infrastructure Development — बुनियादी सुविधाओं का विकास",
        description:
          "Improve infrastructure, connectivity, urban development and public facilities across India.",
      },
      {
        title: "Tourism & Cultural Development — पर्यटन एवं सांस्कृतिक विकास",
        description:
          "Promote India's tourism, heritage, culture and traditional identity internationally.",
      },
      {
        title: "NRI Engagement — प्रवासी की सहभागिता",
        description:
          "Create opportunities for NRIs to contribute to development through investment, expertise and community initiatives.",
      },
    ],
  },
  "Retired / सेवानिवृत्त": {
    question: "वरिष्ठ नागरिकों एवं सेवानिवृत्त लोगों के लिए किन विषयों को प्राथमिकता मिलनी चाहिए?",
    items: [
      {
        title: "Pension Enhancement — पेंशन में वृद्धि",
        description:
          "Increase pension benefits to provide better financial security to retired individuals.",
      },
      {
        title: "Healthcare — स्वास्थ्य सुविधाएं",
        description:
          "Provide affordable medical treatment, better healthcare facilities and comprehensive health insurance for senior citizens.",
      },
      {
        title: "Senior Citizen Welfare — वरिष्ठ नागरिक कल्याण",
        description:
          "Introduce special welfare schemes, benefits and support programmes for senior citizens.",
      },
      {
        title: "Tax Relief — करों में राहत",
        description:
          "Provide tax relief and higher exemption limits for retired individuals and pensioners.",
      },
      {
        title: "Social Security — सामाजिक सुरक्षा",
        description:
          "Strengthen pension schemes, financial assistance and social security programmes for senior citizens.",
      },
      {
        title: "Affordable Medicines — सस्ती दवाइयां",
        description:
          "Ensure access to affordable medicines and reduce the financial burden of medical expenses.",
      },
      {
        title: "Senior Citizen Infrastructure — वरिष्ठ नागरिकों के लिए सुविधाएं",
        description:
          "Improve public infrastructure, accessibility, transportation and facilities for senior citizens.",
      },
      {
        title: "Retirement Security — सेवानिवृत्ति सुरक्षा",
        description:
          "Promote financial security and savings schemes to help retired individuals maintain a dignified lifestyle.",
      },
      {
        title: "Priority Services — प्राथमिकता सेवाएं",
        description:
          "Provide priority access to government services, healthcare facilities and public services for senior citizens.",
      },
      {
        title: "Social & Community Engagement — सामाजिक एवं सामुदायिक सहभागिता",
        description:
          "Promote senior citizen centres, community activities and programmes that encourage social participation.",
      },
    ],
  },
  "Job Seeker / रोजगार तलाश रहे": {
    question: "युवाओं के रोजगार के लिए बजट में किन विषयों को प्राथमिकता मिलनी चाहिए?",
    items: [
      {
        title: "Employment Opportunities — रोजगार के अवसर",
        description: "Create more employment opportunities across government and private sectors.",
      },
      {
        title: "Government Jobs — सरकारी नौकरियां",
        description:
          "Ensure timely recruitment, transparent selection processes and adequate opportunities in government jobs.",
      },
      {
        title: "Skill Development — कौशल विकास",
        description:
          "Promote industry-oriented training, technical education and skill development programmes.",
      },
      {
        title: "Competitive Exam Support — प्रतियोगी परीक्षा सहायता",
        description:
          "Provide affordable coaching, study materials and support for competitive examinations.",
      },
      {
        title: "Private Sector Employment — निजी क्षेत्र में रोजगार",
        description:
          "Encourage industries and businesses to create more employment opportunities for young people.",
      },
      {
        title: "Startup & Entrepreneurship — स्टार्टअप एवं उद्यमिता",
        description:
          "Promote startups, entrepreneurship and self-employment through financial and policy support.",
      },
      {
        title: "Employment & Placement Support — रोजगार एवं प्लेसमेंट सहायता",
        description:
          "Strengthen employment exchanges, placement services, job fairs and career guidance programmes.",
      },
      {
        title: "Digital & Technical Skills — डिजिटल एवं तकनीकी कौशल",
        description:
          "Promote training in IT, artificial intelligence, digital technologies and emerging skills.",
      },
      {
        title: "Apprenticeship & Internship — अप्रेंटिसशिप एवं इंटर्नशिप",
        description:
          "Create more apprenticeships, internships and practical training opportunities for young people.",
      },
      {
        title: "Affordable Business Loans — सस्ता व्यवसायिक ऋण",
        description:
          "Provide affordable loans and financial assistance to young people interested in starting their own businesses.",
      },
    ],
  },
};

export interface BalanceAllocationItem {
  sector: string;
  amount: number;
}

export interface RolePrioritySubmission {
  topics: string[];
  suggestion?: string;
}

export interface BudgetParticipantDetails {
  name: string;
  phone: string;
  email?: string;
  state: string;
  city: string;
  role: string;
}

export interface BudgetExpectationRecord extends BudgetParticipantDetails {
  id: string;
  prioritySector: string;
  balanceAllocations: BalanceAllocationItem[];
  totalAllocatedPoints: number;
  rolePriority: RolePrioritySubmission;
  createdAt: string;
}

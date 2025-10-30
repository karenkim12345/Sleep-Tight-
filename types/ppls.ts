export interface ActiveIngredient {
  pcCode?: string;
  activeIng: string;
  casNumber?: string;
  activeIngPercent?: number;
}

export interface PdfFile {
  pdfFile: string;
  pdfFileAcceptedDate?: string;
  localPath?: string | null;
}

interface CompanyInfo {
  name?: string;
  contactPerson?: string;
  divisionName?: string;
  phone?: string;
  fax?: string;
  email?: string;
  street?: string;
  poBox?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface Product {
  epaRegNo: string;
  productName: string;
  productStatus?: string;
  productStatusDate?: string;
  signalWord?: string;
  rupYn?: string;
  formulations?: string[];
  activeIngredients?: ActiveIngredient[];
  sites?: string[];
  pests?: string[];
  pdfFiles?: PdfFile[];
  companyInfo?: CompanyInfo;
  companyAgentInfo?: CompanyInfo;
  altBrandNames?: string[];
  types?: string[];
  epadistNo?: string | null;
  // Optional distributor-related fields (present for some records)
  sec3riNum?: string | null;
  distributorStatus?: string | null;
  distributorStatusDate?: string | null;
  // Pre-mapped contact information from contact.json
  companyAddress?: string[];
  companyContact?: string[];
}

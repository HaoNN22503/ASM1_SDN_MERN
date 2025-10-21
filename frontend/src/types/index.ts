export interface User {
  _id: string;
  name: string;
  email: string;
  YOB: number;
  gender: "Male" | "Female";
  isAdmin: boolean;
  createdAt?: string;
}

export interface Brand {
  _id: string;
  brandName: string;
}

export interface Comment {
  _id: string;
  author: {
    _id: string;
    name: string;
  };
  content: string;
  rating: number;
  createdAt: string;
}

export interface Perfume {
  _id: string;
  perfumeName: string;
  description: string;
  price: number;
  volume: number;
  concentration: string;
  targetAudience: "male" | "female" | "unisex";
  ingredients: string;
  uri: string[];
  brand: Brand;
  comments?: Comment[];
}

export interface Stats {
  totalBrands: number;
  totalPerfumes: number;
  totalMembers: number;
  totalAdmins: number;
}

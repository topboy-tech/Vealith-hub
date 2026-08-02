export type OrderStatus =
  | "Pending"
  | "Accepted"
  | "In Progress"
  | "Delivered"
  | "Revision Requested"
  | "Completed"
  | "Cancelled";

export type Order = {
  id: string;

  buyerId: string;

  sellerId: string;

  serviceId: string;

  serviceTitle: string;

  serviceImage: string;

  selectedPackage:
    | "basic"
    | "standard"
    | "premium";

  price: string;

  deliveryTime: string;

  status: OrderStatus;

  requirements: string;

  createdAt?: any;
};
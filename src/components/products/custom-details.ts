import type { ComponentType } from "react";
import { QwikmartDetails } from "./QwikmartDetails";
import { BooqoraDetails } from "./BooqoraDetails";

/**
 * Products whose description area is a hand-built page instead of the generic sections.
 * Key: product slug. The product page still renders the title, banner, purchase box,
 * licence table, FAQs and reviews around it.
 */
export const customDetails: Record<string, ComponentType> = {
  "qwikmart-all-in-one-quick-commerce-ecommerce-platform": QwikmartDetails,
  "booqora-rental-management-booking-platform": BooqoraDetails,
};

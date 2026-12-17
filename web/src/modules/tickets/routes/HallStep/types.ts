/** One hall card prepared for the step's list: the backend hall narrowed to
 * the values the card renders, including its derived seat count. */
export type HallCardModel = {
  id: string;
  name: string;
  meta: string;
  features: string[];
  isSelected: boolean;
};

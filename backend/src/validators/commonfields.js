import * as Yup from 'yup';

export const addressField = Yup.string()
  .trim()
  .required('address is required');

export const floorAreaField = Yup.number()
  .nullable()
  .typeError('floor_area_m2 must be a number')

export const realestateURLField = Yup.string()
  .url('realestate_url must be a valid URL')
  .required('realestate_url is required');

export const imageURLField = Yup.string()
    .url('image_url must be a valid URL')
    .required('image_url is required');

export const propertyIDField = Yup.number()
  .typeError('property_id must be a number')
  .required('property_id is required');

export const pageNumberField = Yup.number()
  .typeError('page_no must be a number')
  .required('page_no is required');

export const cv_dateField = Yup.date()
.required('cv_date is required')
.typeError('cv_date must be a valid date');

export const cv_value_textField = Yup.string()
.trim()
.required('cv value is required');

export const cv_valuetField = Yup.number()
.typeError('cv value must be a number')
.required('cv value is required');

export const pricingMethodField = Yup.mixed()
  .required('pricing_method is required');

export const district = Yup.string()
  .trim()
  .required('district required');

export const suburb = Yup.string()
  .trim()
  .required('suburb required');

export const property_type = Yup.string()
  .trim()
  .required('property_type required');

export const landAreaField = Yup.number()
  .nullable()
  .typeError('land_area_m2 must be a number');

export const bedroomsField = Yup.number()
  .nullable()
  .typeError('bedrooms must be a number');

export const bathroomsField = Yup.number()
  .nullable()
  .typeError('bathrooms must be a number');

export const garagesField = Yup.number()
  .nullable()
  .typeError('garages must be a number');

export const landValueField = Yup.number()
  .nullable()
  .typeError('land_value must be a number');

export const improvementValueField = Yup.number()
  .nullable()
  .typeError('improvement_value must be a number');

export const capitalValuationDateField = Yup.date()
  .nullable()
  .typeError('capital_valuation_date must be a valid date');

export const statusField = Yup.string()
  .nullable()
  .trim();

export const soldPriceField = Yup.number()
  .nullable()
  .typeError('sold_price must be a number');

export const saleHistoryDateField = Yup.date()
  .nullable()
  .typeError('sale_history_date must be a valid date');
export const daysOnMarketField = Yup.number()
  .nullable()
  .integer('days_on_market must be a whole number')
  .typeError('days_on_market must be a number');

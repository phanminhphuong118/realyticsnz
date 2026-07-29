import * as Yup from 'yup';
import { 
    addressField, 
    floorAreaField, 
    realestateURLField, 
    imageURLField, 
    propertyIDField, 
    pageNumberField, 
    cv_dateField, 
    cv_value_textField, 
    cv_valuetField, 
    pricingMethodField,
    district, 
    suburb,
    property_type,
    landAreaField,
    bedroomsField,
    bathroomsField,
    garagesField,
    landValueField,
    improvementValueField,
    capitalValuationDateField,
    statusField,
    soldPriceField,
    saleHistoryDateField,
    daysOnMarketField
 } from './commonfields.js';

export const addressFloorAreaSchema = Yup.object({
  address: addressField,
  floor_area_m2: floorAreaField
});

export const newpropertySchema = Yup.object({
    realestate_url: realestateURLField,
    image_url: imageURLField,
    address: addressField,
    floor_area_m2: floorAreaField,
    land_area_m2: landAreaField,
    bedrooms: bedroomsField,
    bathrooms: bathroomsField,
    garages: garagesField,
    land_value: landValueField,
    improvement_value: improvementValueField,
    capital_valuation_date: capitalValuationDateField,
    status: statusField,
    sold_price: soldPriceField,
    sale_history_date: saleHistoryDateField,
    days_on_market: daysOnMarketField,
    district: district,
    suburb: suburb,
    property_type: property_type
})

export const propertyURLSchema = Yup.object({
    realestate_url: realestateURLField
})

export const propertyPriceSchema = Yup.object({
    property_id: propertyIDField,
    pricing_method: pricingMethodField
})

export const listingSchema = Yup.object({
    page_no: pageNumberField,
    realestate_url: realestateURLField
})

export const propertyCVSchema = Yup.object({
    cv_date: cv_dateField,
    cv_value_text: cv_value_textField,
    cv_value: cv_valuetField
})

export const propertyDetailsSchema = Yup.object({
    property_id: propertyIDField,
    land_area_m2: landAreaField,
    bedrooms: bedroomsField,
    bathrooms: bathroomsField,
    garages: garagesField,
    land_value: landValueField,
    improvement_value: improvementValueField,
    capital_valuation_date: capitalValuationDateField,
    status: statusField,
    sold_price: soldPriceField,
    sale_history_date: saleHistoryDateField,
    days_on_market: daysOnMarketField
})

export const selectSuburbSchema = Yup.object({
    listSuburbs: Yup.array()
      .of(Yup.string().trim().min(1))
      .min(1, "At least one suburb is required")
      .max(20, "Too many suburbs selected")
      .required("listSuburbs is required"),
  });


  export const searchPropertiesSchema = Yup.object({
    suburbs: Yup.array().of(Yup.string().trim()).default([]),
    districts: Yup.array().of(Yup.string().trim()).default([]),
  
    min_price: Yup.number().min(0).nullable(),
    max_price: Yup.number().min(0).nullable(),
  
    min_area: Yup.number().min(0).nullable(),
    max_area: Yup.number().min(0).nullable(),

    min_bedrooms: Yup.number().integer().min(0).nullable(),
    min_bathrooms: Yup.number().integer().min(0).nullable(),

    has_garage: Yup.boolean().nullable().default(false),
});
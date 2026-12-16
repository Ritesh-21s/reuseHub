const { z } = require('zod');
const { CATEGORIES, CONDITIONS, LISTING_TYPES } = require('../models/Listing');

const imageSchema = z.object({
  url: z.string().url('Invalid image URL'),
  publicId: z.string().min(1, 'Image publicId is required'),
  isPrimary: z.boolean().optional().default(false),
});

const createListingSchema = z
  .object({
    title: z.string().trim().min(3, 'Item name must be at least 3 characters').max(120),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
    category: z.enum(CATEGORIES),
    brand: z.string().trim().max(80).optional().or(z.literal('')),
    condition: z.enum(CONDITIONS),
    listingType: z.enum(LISTING_TYPES),
    images: z.array(imageSchema).min(1, 'At least 1 image is required').max(5, 'Maximum 5 images allowed'),
    sellDetails: z
      .object({
        price: z.coerce.number().min(0, 'Selling price must be 0 or more'),
        originalPrice: z.coerce.number().min(0).optional().nullable(),
        negotiable: z.boolean().optional().default(false),
      })
      .optional(),
    rentDetails: z
      .object({
        pricePerDay: z.coerce.number().min(0, 'Price per day must be 0 or more'),
        pricePerWeek: z.coerce.number().min(0).optional().nullable(),
        securityDeposit: z.coerce.number().min(0).optional().nullable(),
        minDuration: z.coerce.number().int().min(1, 'Minimum duration must be at least 1 day'),
        maxDuration: z.coerce.number().int().min(1, 'Maximum duration must be at least 1 day'),
        availableFrom: z.string().optional().nullable(),
        availableTo: z.string().optional().nullable(),
      })
      .optional(),
    exchangeDetails: z
      .object({
        desiredItem: z.string().trim().min(2, 'Desired item is required'),
        preferredCategory: z.enum([...CATEGORIES, '']).optional().default(''),
        exchangeConditions: z.string().trim().optional().default(''),
        additionalDescription: z.string().trim().optional().default(''),
      })
      .optional(),
    lendDetails: z
      .object({
        isFree: z.boolean().default(true),
        lendingPrice: z.coerce.number().min(0).optional().default(0),
        expectedDuration: z.string().trim().min(1, 'Expected borrowing duration is required'),
        securityDeposit: z.coerce.number().min(0).optional().nullable(),
      })
      .optional(),
    pickupDetails: z.object({
      college: z.string().trim().min(2, 'College name is required'),
      campusLocation: z.string().trim().min(2, 'Campus location is required'),
      preferredLocation: z.string().trim().min(2, 'Preferred pickup location is required'),
      instructions: z.string().trim().optional().default(''),
    }),
  })
  .superRefine((data, ctx) => {
    if (data.listingType === 'sell' && !data.sellDetails) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Sell details are required', path: ['sellDetails'] });
    }
    if (data.listingType === 'rent') {
      if (!data.rentDetails) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Rent details are required', path: ['rentDetails'] });
      } else if (data.rentDetails.maxDuration < data.rentDetails.minDuration) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Maximum duration must be greater than or equal to minimum duration',
          path: ['rentDetails', 'maxDuration'],
        });
      }
    }
    if (data.listingType === 'exchange' && !data.exchangeDetails) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Exchange details are required',
        path: ['exchangeDetails'],
      });
    }
    if (data.listingType === 'lend' && !data.lendDetails) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Lend details are required', path: ['lendDetails'] });
    }
  });

module.exports = { createListingSchema };

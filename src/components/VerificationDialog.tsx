import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, Upload, Check } from "lucide-react";
import WalletConnectButton from 'wallet-connect-button-react';
import WalletErrorBoundary from './WalletErrorBoundary';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { Textarea } from "./ui/textarea";

const personalDetailsSchema = z.object({
  legalName: z.string().optional(),
  day: z.string().optional(),
  month: z.string().optional(),
  year: z.string().optional(),
  documentType: z.string().optional(),
});

const addressSchema = z.object({
  streetAddress: z.string().optional(),
  aptSuite: z.string().optional(),
  postcode: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
});

const organizationSchema = z.object({
  organizationName: z.string().optional(),
  registrationNumber: z.string().optional(),
  taxId: z.string().optional(),
  businessAddress: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
});

const directorDetailsSchema = z.object({
  directorFullName: z.string().optional(),
  directorBirthDay: z.string().optional(),
  directorBirthMonth: z.string().optional(),
  directorBirthYear: z.string().optional(),
  directorPower: z.string().optional(),
});

type PersonalDetailsForm = z.infer<typeof personalDetailsSchema>;
type AddressForm = z.infer<typeof addressSchema>;
type OrganizationForm = z.infer<typeof organizationSchema>;
type DirectorDetailsForm = z.infer<typeof directorDetailsSchema>;

interface VerificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const VerificationDialog: React.FC<VerificationDialogProps> = ({ open, onOpenChange }) => {
  console.log("VerificationDialog rendered with open:", open);
  
  const [step, setStep] = useState(1);
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);
  const [personalData, setPersonalData] = useState<PersonalDetailsForm | null>(null);
  const [addressData, setAddressData] = useState<AddressForm | null>(null);
  const [organizationData, setOrganizationData] = useState<OrganizationForm | null>(null);
  const [walletAttributes, setWalletAttributes] = useState<any>(null);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [walletFilledFields, setWalletFilledFields] = useState<Set<string>>(new Set());
  const dialogContentRef = useRef<HTMLDivElement>(null);

  // Scroll to top when step changes
  useEffect(() => {
    if (dialogContentRef.current) {
      dialogContentRef.current.scrollTop = 0;
    }
  }, [step]);

  // Helper function to parse date string
  const parseDateString = (dateStr: string) => {
    // Handle formats like "2000-03-24" or "23-05-2000"
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      // Check if it's YYYY-MM-DD or DD-MM-YYYY format
      if (parts[0].length === 4) {
        // YYYY-MM-DD format
        return {
          year: parts[0],
          month: new Date(0, parseInt(parts[1]) - 1).toLocaleString('en', { month: 'long' }),
          day: parts[2]
        };
      } else {
        // DD-MM-YYYY format
        return {
          year: parts[2],
          month: new Date(0, parseInt(parts[1]) - 1).toLocaleString('en', { month: 'long' }),
          day: parts[0]
        };
      }
    }
    return null;
  };


  const personalForm = useForm<PersonalDetailsForm>({
    resolver: zodResolver(personalDetailsSchema),
    defaultValues: {
      legalName: "",
      day: "",
      month: "",
      year: "",
      documentType: "",
    },
  });

  const addressForm = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      streetAddress: "",
      aptSuite: "",
      postcode: "",
      city: "",
      country: "",
    },
  });

  const organizationForm = useForm<OrganizationForm>({
    resolver: zodResolver(organizationSchema),
    defaultValues: {
      organizationName: "",
      registrationNumber: "",
      taxId: "",
      businessAddress: "",
      city: "",
      postalCode: "",
      country: "",
    },
  });

  const directorForm = useForm<DirectorDetailsForm>({
    resolver: zodResolver(directorDetailsSchema),
    defaultValues: {
      directorFullName: "",
      directorBirthDay: "",
      directorBirthMonth: "",
      directorBirthYear: "",
      directorPower: "",
    },
  });

  // Auto-fill forms when wallet attributes are received
  useEffect(() => {
    if (walletAttributes) {
      const filledFields = new Set<string>();

      // Fill personal details
      if (walletAttributes.given_name && walletAttributes.family_name) {
        const fullName = `${walletAttributes.given_name} ${walletAttributes.family_name}`;
        personalForm.setValue('legalName', fullName);
        filledFields.add('legalName');
      }

      if (walletAttributes.birthdate) {
        const parsedDate = parseDateString(walletAttributes.birthdate);
        if (parsedDate) {
          personalForm.setValue('day', parsedDate.day);
          personalForm.setValue('month', parsedDate.month);
          personalForm.setValue('year', parsedDate.year);
          filledFields.add('day');
          filledFields.add('month');
          filledFields.add('year');
        }
      }

      // Fill address details
      if (walletAttributes.street_address) {
        let fullAddress = walletAttributes.street_address;
        if (walletAttributes.house_number) {
          fullAddress = `${walletAttributes.street_address} ${walletAttributes.house_number}`;
        }
        addressForm.setValue('streetAddress', fullAddress);
        filledFields.add('streetAddress');
      }

      // Grey out apt/suite field when wallet is used (make it non-editable)
      if (walletAttributes) {
        addressForm.setValue('aptSuite', '');
        filledFields.add('aptSuite');
      }

      if (walletAttributes.postal_code) {
        addressForm.setValue('postcode', walletAttributes.postal_code);
        filledFields.add('postcode');
      }

      if (walletAttributes.locality) {
        addressForm.setValue('city', walletAttributes.locality);
        filledFields.add('city');
      }

      if (walletAttributes.country) {
        addressForm.setValue('country', walletAttributes.country);
        filledFields.add('country');
      }

      // Fill organization details
      if (walletAttributes.legal_entity_name) {
        organizationForm.setValue('organizationName', walletAttributes.legal_entity_name);
        filledFields.add('organizationName');
      }

      if (walletAttributes.legal_entity_id) {
        organizationForm.setValue('registrationNumber', walletAttributes.legal_entity_id);
        filledFields.add('registrationNumber');
      }

      if (walletAttributes.legal_entity_registered_address_admin_unit_level1) {
        organizationForm.setValue('businessAddress', walletAttributes.legal_entity_registered_address_admin_unit_level1);
        filledFields.add('businessAddress');
      }

      if (walletAttributes.legal_entity_registered_address_post_code) {
        organizationForm.setValue('postalCode', walletAttributes.legal_entity_registered_address_post_code);
        filledFields.add('postalCode');
      }

      if (walletAttributes.legal_entity_registration_member_state) {
        organizationForm.setValue('country', walletAttributes.legal_entity_registration_member_state);
        filledFields.add('country');
      }

      // Fill organization city with Utrecht when wallet is used
      if (walletAttributes) {
        organizationForm.setValue('city', 'Utrecht');
        filledFields.add('city');
      }

      // Fill director details
      if (walletAttributes.representative_full_name) {
        directorForm.setValue('directorFullName', walletAttributes.representative_full_name);
        filledFields.add('directorFullName');
      }

      if (walletAttributes.representative_birth_date) {
        const parsedDate = parseDateString(walletAttributes.representative_birth_date);
        if (parsedDate) {
          directorForm.setValue('directorBirthDay', parsedDate.day);
          directorForm.setValue('directorBirthMonth', parsedDate.month);
          directorForm.setValue('directorBirthYear', parsedDate.year);
          filledFields.add('directorBirthDay');
          filledFields.add('directorBirthMonth');
          filledFields.add('directorBirthYear');
        }
      }

      if (walletAttributes.representative_legal_authority_rule) {
        directorForm.setValue('directorPower', walletAttributes.representative_legal_authority_rule);
        filledFields.add('directorPower');
      }

      setWalletFilledFields(filledFields);
    }
  }, [walletAttributes, personalForm, addressForm, organizationForm, directorForm]);

  const handleStartVerification = () => {
    if (agreedToPrivacy) {
      setStep(2);
    }
  };

  const handlePersonalDetailsSubmit = (data: PersonalDetailsForm) => {
    setPersonalData(data);
    setStep(3);
  };

  const handleAddressSubmit = (data: AddressForm) => {
    setAddressData(data);
    setStep(4);
  };

  const handleOrganizationSubmit = (data: OrganizationForm) => {
    setOrganizationData(data);
    setStep(5);
  };

  const handleDirectorDetailsSubmit = (data: DirectorDetailsForm) => {
    setStep(6);
  };

  const handleFinalSubmit = () => {
    // Handle final submission
    console.log("Personal Data:", personalData);
    console.log("Address Data:", addressData);
    console.log("Organization Data:", organizationData);
    console.log("Director Details:", directorForm.getValues());
    onOpenChange(false);
    setStep(1);
    setPersonalData(null);
    setAddressData(null);
    setOrganizationData(null);
    setWalletAttributes(null);
    setWalletFilledFields(new Set());
    personalForm.reset();
    addressForm.reset();
    organizationForm.reset();
    directorForm.reset();
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const documentTypes = [
    "Driving licence",
    "Current EU passport",
    "EU ID card",
    "Residence permit",
    "EU Digital Identity Wallet"
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent ref={dialogContentRef} className="max-w-2xl max-h-[90vh] overflow-y-auto">
        {step === 1 && (
          <>
            <DialogHeader className="flex flex-row items-center gap-4 space-y-0 pb-4">
              <DialogTitle className="text-xl font-normal">Verify your identity</DialogTitle>
              <DialogDescription>
                Complete the identity verification process to enable payments
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-3">An ID to verify that it's really you</h3>
                <p className="text-sm text-gray-600 mb-3">Accepted documents include:</p>
                <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                  <li>Driving licence</li>
                  <li>Current EU passport</li>
                  <li>EU ID card</li>
                  <li>Residence permit</li>
                  <li>EU Digital Identity Wallet</li>
                </ul>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-3">You'll need a document showing your name and current address</h3>
                <p className="text-sm text-gray-600 mb-3">Accepted documents include:</p>
                <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                  <li>A government-issued document or photo ID</li>
                  <li>A utility or phone bill (with a date in the last 60 days)</li>
                  <li>A bank statement (with a date in the last 60 days)</li>
                  <li>A lease or mortgage agreement</li>
                  <li>Company information extract and attestations from EU Digital Identity Wallet</li>
                </ul>
              </div>

              <div className="text-xs text-gray-500 leading-relaxed">
                <p className="mb-2">
                  <a href="#" className="text-google-blue underline">Find out more about verification</a>
                </p>
                <p className="mb-4">
                  The information that you submit is required to comply with the identity verification 
                  obligations in the relevant laws and regulations. Google may also use this information 
                  to protect against fraud and abuse and to improve our verification services for Google 
                  Pay products. Please note that we cannot engage in any financial transaction if you 
                  refuse to provide the above information. Your personal information will be added to 
                  your payments profile. Your personal information will be stored securely and used in 
                  accordance with the Google Payments <a href="#" className="text-google-blue underline">Privacy Notice</a>.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox 
                  id="privacy-agreement"
                  checked={agreedToPrivacy}
                  onCheckedChange={(checked) => setAgreedToPrivacy(checked as boolean)}
                />
                <Label htmlFor="privacy-agreement" className="text-sm text-gray-600 leading-relaxed">
                  I agree to the collection, use, retention and processing of my ID and personal data 
                  as described in the Google Payments Privacy Notice.
                </Label>
              </div>

              <div className="flex justify-end">
                <Button 
                  onClick={handleStartVerification}
                  disabled={!agreedToPrivacy}
                  className="bg-google-blue hover:bg-google-blue-hover text-white"
                >
                  Start verification
                </Button>
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <DialogHeader className="flex flex-row items-center gap-4 space-y-0 pb-4">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <DialogTitle className="text-xl font-normal">Verify your identity</DialogTitle>
              <DialogDescription>
                Step 1: Provide your personal identity information
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Wallet Connection Section */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    {walletAttributes ? (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Received attributes:</h4>
                        <pre className="text-xs bg-white p-3 rounded border overflow-auto max-h-40">
                          {JSON.stringify(walletAttributes, null, 2)}
                        </pre>
                      </div>
                    ) : (
                      <div className="text-center">
                        <WalletErrorBoundary>
                          <div className="inline-block">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-white rounded-sm p-1 shadow-sm border border-gray-200 flex items-center justify-center">
                                <img 
                                  src="/logo-eudiw.png" 
                                  alt="EU Digital Identity Wallet" 
                                  className="max-w-full max-h-full object-contain"
                                />
                              </div>
                              <WalletConnectButton
                                clientId="nlw_bc45e349dfe586ac0290e0ad951436a7"
                                apiKey="03a2d5c2665d877ee8ccd8aef8df440e3a8cbc99c2e9892bfcedca978956e2e5"
                                label="Share data from your wallet"
                                lang="en"
                                onSuccess={(attrs) => {
                                  console.log("Wallet connection successful:", attrs);
                                  setWalletAttributes(attrs);
                                }}
                              />
                            </div>
                          </div>
                        </WalletErrorBoundary>
                      </div>
                    )}
                  </div>
                  
                  {/* Subtitle line */}
                  <div className="text-center text-sm text-gray-500 mb-6">
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-300"></div>
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="bg-white px-4">or fill in manually</span>
                      </div>
                    </div>
                  </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-google-blue text-white rounded-full flex items-center justify-center text-sm font-medium min-w-[24px] min-h-[24px]">
                  1
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Personal identity</h3>

                  <Form {...personalForm}>
                    <form onSubmit={personalForm.handleSubmit(handlePersonalDetailsSubmit)} className="space-y-4">
                      <FormField
                        control={personalForm.control}
                        name="legalName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center gap-2">
                              Legal name
                              {walletFilledFields.has('legalName') && (
                                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                                  Filled by wallet
                                </span>
                              )}
                            </FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                readOnly={walletFilledFields.has('legalName')}
                                className={walletFilledFields.has('legalName') ? 'border-green-500 bg-green-50' : ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div>
                        <Label className="text-sm font-medium text-gray-900 mb-3 block">
                          Your date of birth must match your ID
                        </Label>
                        <div className="grid grid-cols-3 gap-3">
                          <FormField
                            control={personalForm.control}
                            name="day"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm text-gray-600">Day</FormLabel>
                                <FormControl>
                                  <Input 
                                    {...field} 
                                    placeholder="23" 
                                    readOnly={walletFilledFields.has('day')}
                                    className={walletFilledFields.has('day') ? 'border-green-500 bg-green-50' : ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={personalForm.control}
                            name="month"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm text-gray-600">Month</FormLabel>
                                <Select 
                                  onValueChange={field.onChange} 
                                  defaultValue={field.value}
                                  disabled={walletFilledFields.has('month')}
                                >
                                  <FormControl>
                                    <SelectTrigger className={walletFilledFields.has('month') ? 'border-green-500 bg-green-50' : ''}>
                                      <SelectValue placeholder="May" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {months.map((month) => (
                                      <SelectItem key={month} value={month}>
                                        {month}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={personalForm.control}
                            name="year"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm text-gray-600">Year</FormLabel>
                                <FormControl>
                                  <Input 
                                    {...field} 
                                    placeholder="1994" 
                                    readOnly={walletFilledFields.has('year')}
                                    className={walletFilledFields.has('year') ? 'border-green-500 bg-green-50' : ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <div className={walletAttributes ? 'opacity-50 pointer-events-none' : ''}>
                        <div className="flex items-center gap-2 mb-3">
                          <Label className="text-sm font-medium text-gray-900">Upload your ID</Label>
                          {walletAttributes && (
                            <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                              Filled by wallet
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-3">
                          Make sure that the document image that you upload is readable by following the{" "}
                          <a href="#" className="text-google-blue underline">document upload guidelines</a>.
                        </p>
                        
                        <FormField
                          control={personalForm.control}
                          name="documentType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm text-gray-600">Select ID type</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Driving licence" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {documentTypes.map((type) => (
                                    <SelectItem key={type} value={type}>
                                      {type}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="space-y-3 mt-4">
                          <div>
                            <Label className="text-sm font-medium text-gray-700 mb-2 block">Front of ID</Label>
                            <Button variant="outline" className="w-full h-12 gap-2">
                              <Upload className="w-4 h-4" />
                              Upload
                            </Button>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-gray-700 mb-2 block">Back of ID</Label>
                            <Button variant="outline" className="w-full h-12 gap-2">
                              <Upload className="w-4 h-4" />
                              Upload
                            </Button>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between pt-4">
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={handleBack}
                          className="text-gray-600 border-gray-300 hover:bg-gray-50"
                        >
                          Previous
                        </Button>
                        <Button type="submit" className="bg-google-blue hover:bg-google-blue-hover text-white">
                          Next
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </div>
            </div>
          </>
        )}

        {step === 3 && personalData && (
          <>
            <DialogHeader className="flex flex-row items-center gap-4 space-y-0 pb-4">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <DialogTitle className="text-xl font-normal">Verify your identity</DialogTitle>
              <DialogDescription>
                Step 2: Enter your address information
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Address Information */}
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-google-blue text-white rounded-full flex items-center justify-center text-sm font-medium min-w-[24px] min-h-[24px]">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-2">Enter your address</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Enter either what's on your ID or your permanent address
                  </p>

                  <Form {...addressForm}>
                    <form onSubmit={addressForm.handleSubmit(handleAddressSubmit)} className="space-y-4">
                      <FormField
                        control={addressForm.control}
                        name="streetAddress"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Street address</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                readOnly={walletFilledFields.has('streetAddress')}
                                className={walletFilledFields.has('streetAddress') ? 'border-green-500 bg-green-50' : ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={addressForm.control}
                        name="aptSuite"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Apt, suite, etc. (optional)</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                readOnly={walletFilledFields.has('aptSuite')}
                                className={walletFilledFields.has('aptSuite') ? 'border-green-500 bg-green-50' : ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={addressForm.control}
                          name="postcode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Postcode</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  readOnly={walletFilledFields.has('postcode')}
                                  className={walletFilledFields.has('postcode') ? 'border-green-500 bg-green-50' : ''}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={addressForm.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Town/City</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  readOnly={walletFilledFields.has('city')}
                                  className={walletFilledFields.has('city') ? 'border-green-500 bg-green-50' : ''}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={addressForm.control}
                        name="country"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Country/region</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                readOnly={walletFilledFields.has('country')}
                                className={walletFilledFields.has('country') ? 'border-green-500 bg-green-50' : ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className={`space-y-4 ${walletAttributes ? 'opacity-50 pointer-events-none' : ''}`}>
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <Label className="text-sm font-medium text-gray-900">
                              Upload a document showing your current address
                            </Label>
                            {walletAttributes && (
                              <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                                Filled by wallet
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-3">
                            Provide a photo of a proof of address document from the following list. Your name and address must be clearly visible.
                          </p>
                          
                          <Button variant="outline" className="w-full h-12 gap-2">
                            <Upload className="w-4 h-4" />
                            Upload address document
                          </Button>
                          
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-4">
                            <p className="font-medium text-gray-900 mb-2">DOCUMENTS THAT WE ACCEPT:</p>
                            <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                              <li>A government-issued document or photo ID</li>
                              <li>A utility or phone bill (with a date in the last 60 days)</li>
                              <li>A bank statement (with a date in the last 60 days)</li>
                              <li>A lease or mortgage agreement</li>
                              <li>EU Digital Identity Wallet</li>
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between pt-4">
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={handleBack}
                          className="text-gray-600 border-gray-300 hover:bg-gray-50"
                        >
                          Previous
                        </Button>
                        <Button type="submit" className="bg-google-blue hover:bg-google-blue-hover text-white">
                          Next
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </div>
            </div>
          </>
        )}

        {step === 4 && personalData && addressData && (
          <>
            <DialogHeader className="flex flex-row items-center gap-4 space-y-0 pb-4">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <DialogTitle className="text-xl font-normal">Verify your identity</DialogTitle>
              <DialogDescription>
                Step 3: Enter your organisation general information
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Organization Information */}
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-google-blue text-white rounded-full flex items-center justify-center text-sm font-medium min-w-[24px] min-h-[24px]">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-2">Enter your organisation general information</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Provide your organization details for verification and compliance purposes.
                  </p>

                  <Form {...organizationForm}>
                    <form onSubmit={organizationForm.handleSubmit(handleOrganizationSubmit)} className="space-y-4">
                      <FormField
                        control={organizationForm.control}
                        name="organizationName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Organization name</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                readOnly={walletFilledFields.has('organizationName')}
                                className={walletFilledFields.has('organizationName') ? 'border-green-500 bg-green-50' : ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={organizationForm.control}
                        name="registrationNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Registration number</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                readOnly={walletFilledFields.has('registrationNumber')}
                                className={walletFilledFields.has('registrationNumber') ? 'border-green-500 bg-green-50' : ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={organizationForm.control}
                        name="taxId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tax ID</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={organizationForm.control}
                        name="businessAddress"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Business address</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                readOnly={walletFilledFields.has('businessAddress')}
                                className={walletFilledFields.has('businessAddress') ? 'border-green-500 bg-green-50' : ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={organizationForm.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>City</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  readOnly={walletFilledFields.has('city')}
                                  className={walletFilledFields.has('city') ? 'border-green-500 bg-green-50' : ''}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={organizationForm.control}
                          name="postalCode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Postal code</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  readOnly={walletFilledFields.has('postalCode')}
                                  className={walletFilledFields.has('postalCode') ? 'border-green-500 bg-green-50' : ''}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={organizationForm.control}
                        name="country"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Country</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                readOnly={walletFilledFields.has('country')}
                                className={walletFilledFields.has('country') ? 'border-green-500 bg-green-50' : ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />


                      <div className="flex justify-between pt-4">
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={handleBack}
                          className="text-gray-600 border-gray-300 hover:bg-gray-50"
                        >
                          Previous
                        </Button>
                        <Button type="submit" className="bg-google-blue hover:bg-google-blue-hover text-white">
                          Next
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </div>
            </div>
          </>
        )}


        {step === 5 && personalData && organizationData && addressData && (
          <>
            <DialogHeader className="flex flex-row items-center gap-4 space-y-0 pb-4">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <DialogTitle className="text-xl font-normal">Verify your identity</DialogTitle>
              <DialogDescription>
                Step 4: Enter director details and organization structure
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Director Details */}
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-google-blue text-white rounded-full flex items-center justify-center text-sm font-medium min-w-[24px] min-h-[24px]">
                  4
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-2">Director details and organization structure</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Provide details about the company director and upload organization structure documents.
                  </p>

                  <Form {...directorForm}>
                    <form onSubmit={directorForm.handleSubmit(handleDirectorDetailsSubmit)} className="space-y-4">
                      <FormField
                        control={directorForm.control}
                        name="directorFullName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Director full name</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                readOnly={walletFilledFields.has('directorFullName')}
                                className={walletFilledFields.has('directorFullName') ? 'border-green-500 bg-green-50' : ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div>
                        <Label className="text-sm font-medium text-gray-900 mb-3 block">
                          Director date of birth
                        </Label>
                        <div className="grid grid-cols-3 gap-3">
                          <FormField
                            control={directorForm.control}
                            name="directorBirthDay"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm text-gray-600">Day</FormLabel>
                                <FormControl>
                                  <Input 
                                    {...field} 
                                    placeholder="23" 
                                    readOnly={walletFilledFields.has('directorBirthDay')}
                                    className={walletFilledFields.has('directorBirthDay') ? 'border-green-500 bg-green-50' : ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={directorForm.control}
                            name="directorBirthMonth"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm text-gray-600">Month</FormLabel>
                                <Select 
                                  onValueChange={field.onChange} 
                                  defaultValue={field.value}
                                  disabled={walletFilledFields.has('directorBirthMonth')}
                                >
                                  <FormControl>
                                    <SelectTrigger className={walletFilledFields.has('directorBirthMonth') ? 'border-green-500 bg-green-50' : ''}>
                                      <SelectValue placeholder="May" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {months.map((month) => (
                                      <SelectItem key={month} value={month}>
                                        {month}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={directorForm.control}
                            name="directorBirthYear"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm text-gray-600">Year</FormLabel>
                                <FormControl>
                                  <Input 
                                    {...field} 
                                    placeholder="1980" 
                                    readOnly={walletFilledFields.has('directorBirthYear')}
                                    className={walletFilledFields.has('directorBirthYear') ? 'border-green-500 bg-green-50' : ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <FormField
                        control={directorForm.control}
                        name="directorPower"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Director power/authority</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="Describe the director's power and authority within the organization" 
                                readOnly={walletFilledFields.has('directorPower')}
                                className={walletFilledFields.has('directorPower') ? 'border-green-500 bg-green-50' : ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="space-y-4">
                        <div>
                          <Label className="text-sm font-medium text-gray-900 mb-3 block">
                            Upload organization structure document
                          </Label>
                          <p className="text-sm text-gray-600 mb-3">
                            Upload a document that shows your organization structure, ownership details, or corporate hierarchy.
                          </p>
                          
                          <Button variant="outline" className="w-full h-12 gap-2">
                            <Upload className="w-4 h-4" />
                            Upload organization structure document
                          </Button>
                        </div>
                      </div>

                      <div className="flex justify-between pt-4">
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={handleBack}
                          className="text-gray-600 border-gray-300 hover:bg-gray-50"
                        >
                          Previous
                        </Button>
                        <Button type="submit" className="bg-google-blue hover:bg-google-blue-hover text-white">
                          Next
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </div>
            </div>
          </>
        )}

        {step === 6 && personalData && addressData && organizationData && (
          <>
            <DialogHeader className="flex flex-row items-center gap-4 space-y-0 pb-4">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <DialogTitle className="text-xl font-normal">Verify your identity</DialogTitle>
              <DialogDescription>
                Step 5: Review and submit your information
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              <div className="text-center mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Review your information</h3>
                <p className="text-sm text-gray-600">
                  Please review all the information you've provided before submitting your verification request.
                </p>
              </div>

              {/* Personal Identity Summary */}
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-google-blue text-white rounded-full flex items-center justify-center min-w-[24px] min-h-[24px]">
                  <Check className="w-3 h-3" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-2">Personal identity</h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>Legal name: {personalData.legalName}</p>
                    <p>Date of birth: {personalData.day} {personalData.month} {personalData.year}</p>
                    <p>Document type: {personalData.documentType}</p>
                    <p>Proof of identity documents uploaded</p>
                  </div>
                </div>
              </div>

              {/* Address Summary */}
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-google-blue text-white rounded-full flex items-center justify-center min-w-[24px] min-h-[24px]">
                  <Check className="w-3 h-3" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-2">Address</h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>Street address: {addressData.streetAddress}</p>
                    {addressData.aptSuite && <p>Apt/Suite: {addressData.aptSuite}</p>}
                    <p>City: {addressData.city}</p>
                    <p>Postcode: {addressData.postcode}</p>
                    <p>Country: {addressData.country}</p>
                    <p>Proof of address document uploaded</p>
                  </div>
                </div>
              </div>

              {/* Organization Summary */}
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-google-blue text-white rounded-full flex items-center justify-center min-w-[24px] min-h-[24px]">
                  <Check className="w-3 h-3" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-2">Organisation general information</h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>Organization name: {organizationData.organizationName}</p>
                    <p>Registration number: {organizationData.registrationNumber}</p>
                    <p>Tax ID: {organizationData.taxId}</p>
                    <p>Business address: {organizationData.businessAddress}</p>
                    <p>City: {organizationData.city}</p>
                    <p>Postal code: {organizationData.postalCode}</p>
                    <p>Country: {organizationData.country}</p>
                  </div>
                </div>
              </div>

              {/* Director Details Summary */}
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-google-blue text-white rounded-full flex items-center justify-center min-w-[24px] min-h-[24px]">
                  <Check className="w-3 h-3" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-2">Director details and organization structure</h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>Director full name: {directorForm.watch('directorFullName')}</p>
                    <p>Director date of birth: {directorForm.watch('directorBirthDay')} {directorForm.watch('directorBirthMonth')} {directorForm.watch('directorBirthYear')}</p>
                    <p>Director power/authority: {directorForm.watch('directorPower')}</p>
                    <p>Organization structure document uploaded</p>
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <div className="flex justify-between">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleBack}
                    className="text-gray-600 border-gray-300 hover:bg-gray-50"
                  >
                    Previous
                  </Button>
                  <Button 
                    onClick={handleFinalSubmit}
                    className="bg-google-blue hover:bg-google-blue-hover text-white"
                  >
                    Submit verification request
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default VerificationDialog;
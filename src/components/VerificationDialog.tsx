import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, Upload, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { Textarea } from "./ui/textarea";

const personalDetailsSchema = z.object({
  legalName: z.string().min(1, "Legal name is required"),
  day: z.string().min(1, "Day is required"),
  month: z.string().min(1, "Month is required"),
  year: z.string().min(1, "Year is required"),
  documentType: z.string().min(1, "Document type is required"),
});

const organizationSchema = z.object({
  organizationName: z.string().min(1, "Organization name is required"),
  registrationNumber: z.string().min(1, "Registration number is required"),
  taxId: z.string().min(1, "Tax ID is required"),
  businessAddress: z.string().min(1, "Business address is required"),
  city: z.string().min(1, "City is required"),
  postalCode: z.string().min(1, "Postal code is required"),
  country: z.string().min(1, "Country is required"),
});

type PersonalDetailsForm = z.infer<typeof personalDetailsSchema>;
type OrganizationForm = z.infer<typeof organizationSchema>;

interface VerificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const VerificationDialog: React.FC<VerificationDialogProps> = ({ open, onOpenChange }) => {
  console.log("VerificationDialog rendered with open:", open);
  
  const [step, setStep] = useState(1);
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);
  const [personalData, setPersonalData] = useState<PersonalDetailsForm | null>(null);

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

  const handleStartVerification = () => {
    if (agreedToPrivacy) {
      setStep(2);
    }
  };

  const handlePersonalDetailsSubmit = (data: PersonalDetailsForm) => {
    setPersonalData(data);
    setStep(3);
  };

  const handleOrganizationSubmit = (data: OrganizationForm) => {
    // Handle final submission
    console.log("Personal Data:", personalData);
    console.log("Organization Data:", data);
    onOpenChange(false);
    setStep(1);
    setPersonalData(null);
    personalForm.reset();
    organizationForm.reset();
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
    "Residence permit"
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        {step === 1 && (
          <>
            <DialogHeader className="flex flex-row items-center gap-4 space-y-0 pb-4">
              <DialogTitle className="text-xl font-normal">Verify your identity</DialogTitle>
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
            </DialogHeader>

            <div className="space-y-6">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-google-blue text-white rounded-full flex items-center justify-center text-sm font-medium">
                  1
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Personal identity</h3>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                    <div className="flex items-start gap-2">
                      <div className="w-4 h-4 bg-google-blue text-white rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                      <div className="text-sm">
                        <p className="font-medium text-gray-900 mb-1">
                          Enter the <strong>exact same name</strong> from the document
                        </p>
                        <p className="text-gray-600">
                          Include your given name and family name, if applicable. To make sure that we have got it right, 
                          we may update the name to match.
                        </p>
                      </div>
                    </div>
                  </div>

                  <Form {...personalForm}>
                    <form onSubmit={personalForm.handleSubmit(handlePersonalDetailsSubmit)} className="space-y-4">
                      <FormField
                        control={personalForm.control}
                        name="legalName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Legal name</FormLabel>
                            <FormControl>
                              <Input {...field} />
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
                                  <Input {...field} placeholder="23" />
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
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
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
                                  <Input {...field} placeholder="1994" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="text-sm font-medium text-gray-900 mb-3 block">Upload your ID</Label>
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

                      <div className="flex justify-end pt-4">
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
            </DialogHeader>

            <div className="space-y-6">
              {/* Personal Identity Summary */}
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-google-blue text-white rounded-full flex items-center justify-center">
                  <Check className="w-3 h-3" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-2">Personal identity</h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>Legal name: {personalData.legalName}</p>
                    <p>Date of birth: {personalData.day} {personalData.month} {personalData.year}</p>
                    <p>Proof of identity document:</p>
                    <div className="flex items-center gap-2 text-google-blue">
                      <div className="w-4 h-4 bg-google-blue/20 rounded"></div>
                      <span>Screenshot from 2024-10-17 16-06-53.png</span>
                    </div>
                    <div className="flex items-center gap-2 text-google-blue">
                      <div className="w-4 h-4 bg-google-blue/20 rounded"></div>
                      <span>Screenshot from 2024-10-17 16-06-53.png</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Organization Information */}
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-google-blue text-white rounded-full flex items-center justify-center text-sm font-medium">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-2">Enter your organisation information</h3>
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
                              <Input {...field} />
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
                              <Input {...field} />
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
                              <Textarea {...field} className="min-h-[80px]" />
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
                                <Input {...field} />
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
                                <Input {...field} />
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
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex justify-end pt-4">
                        <Button type="submit" className="bg-google-blue hover:bg-google-blue-hover text-white">
                          Submit documents
                        </Button>
                      </div>
                    </form>
                  </Form>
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
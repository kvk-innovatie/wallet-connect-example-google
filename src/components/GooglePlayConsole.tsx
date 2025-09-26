import { useState } from "react";
import { Bell, Home, Shield, Users, Package, Download, UserCheck, Activity, Settings, Smartphone, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import VerificationDialog from "./VerificationDialog";

const GooglePlayConsole = () => {
  const [verificationDialogOpen, setVerificationDialogOpen] = useState(false);
  
  const handleGetStartedClick = () => {
    console.log("Get started button clicked");
    console.log("Current dialog state:", verificationDialogOpen);
    setVerificationDialogOpen(true);
    console.log("Dialog should now be open");
  };
  
  const sidebarItems = [
    { icon: Home, label: "Home", active: true },
    { icon: Shield, label: "Policy status" },
    { icon: Users, label: "Users and permissions" },
    { icon: Package, label: "Order management" },
    { icon: Download, label: "Download reports" },
    { icon: UserCheck, label: "Developer account" },
    { icon: Activity, label: "Activity log" },
    { icon: Settings, label: "Settings" },
    { icon: Smartphone, label: "Android developer verification" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-google-blue rounded flex items-center justify-center">
            <div className="w-5 h-5 bg-white rounded-sm flex items-center justify-center">
              <div className="w-3 h-3 bg-google-blue rounded-xs"></div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xl font-normal text-gray-700">Google Play</span>
            <span className="text-xl font-normal text-google-blue">Console</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" className="gap-2">
            <Bell className="w-4 h-4" />
            Notifications
          </Button>
          <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-google-sidebar border-r border-gray-200 min-h-[calc(100vh-73px)]">
          <nav className="py-4">
            {sidebarItems.map((item, index) => (
              <button
                key={index}
                className={`w-full flex items-center gap-3 px-6 py-3 text-left hover:bg-gray-100 transition-colors ${
                  item.active 
                    ? "bg-google-sidebar-selected border-r-2 border-google-blue text-google-blue font-medium" 
                    : "text-gray-700"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm">{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {/* Profile Section */}
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
              <UserCheck className="w-8 h-8 text-gray-500" />
            </div>
            <div>
              <h1 className="text-2xl font-normal text-gray-900">Nieuwlaar</h1>
              <p className="text-sm text-gray-600">Personal account • Account ID: 6932592605503000338</p>
            </div>
          </div>

          {/* Payment Threshold Card */}
          <Card className="border-l-4 border-l-google-border-accent bg-white p-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-normal text-google-blue mb-2">
                  You have reached the threshold of earnings to get paid
                </h2>
                <p className="text-gray-600">
                  Your earnings have reached the €3,000 threshold for payment. To receive your payments, you need to verify your identity and organization documents to comply with our payment policies and regulatory requirements.
                </p>
              </div>

              <div className="flex items-start gap-4 py-4">
                <ArrowRight className="w-5 h-5 text-google-blue mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="text-base font-medium text-google-blue mb-2">
                    Verify your identity and organisation
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Upload official documents to verify your identity and organization details. This process ensures secure payments and compliance with financial regulations. The verification process may take a few days.
                  </p>
                  <Button 
                    className="bg-google-blue hover:bg-google-blue-hover text-white"
                    onClick={handleGetStartedClick}
                  >
                    Get started
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </main>
      </div>
      
      <VerificationDialog 
        open={verificationDialogOpen}
        onOpenChange={(open) => {
          console.log("Dialog onOpenChange called with:", open);
          setVerificationDialogOpen(open);
        }}
      />
    </div>
  );
};

export default GooglePlayConsole;
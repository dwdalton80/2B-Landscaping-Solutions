import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import ServiceRequestModal from "@/components/ServiceRequestModal";
import SocialShareButtons from "@/components/SocialShareButtons";
import { addSchemaMarkup } from "@/lib/schema";
import { setOGTags } from "@/lib/og-tags";

import { getServicePageForPath, servicePages, servicePath, SITE_ORIGIN } from "@/lib/service-pages";

export function ServiceDetail() {
  const [location, navigate] = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const service = getServicePageForPath(location);

  // Add Service and Breadcrumb schema markup for SEO
  useEffect(() => {
    if (!service) return;

    // Set page title and OG tags
    document.title = service.title;
    const url = new URL(servicePath(service.id), SITE_ORIGIN).href;
    setOGTags(`/services/${service.id}`, {
      title: service.title,
      description: service.description,
      url,
    });

    // Service schema
    const serviceSchema = {
      "@context": "https://schema.org",
      "@type": "Service",
      name: service.title,
      description: service.description,
      provider: {
        "@type": "LocalBusiness",
        name: "2B Landscaping",
        url: "https://2blandscapingsolutions.com",
        telephone: "(580) 916-2686",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Hwy 48/78",
          addressLocality: "Durant",
          addressRegion: "OK",
          postalCode: "74701",
          addressCountry: "US",
        },
      },
      areaServed: [
        { "@type": "City", name: "Durant, OK" },
        { "@type": "City", name: "Bryan, OK" },
      ],
      availableChannel: {
        "@type": "ServiceChannel",
        serviceUrl: url,
      },
    };
    addSchemaMarkup(serviceSchema);
    // Note: Breadcrumb schema is already added by Breadcrumbs component on route changes
  }, [service]);

  const handleRequestQuote = () => {
    // Navigate to home page first, then scroll to contact
    navigate("/");
    // Use setTimeout to ensure navigation completes before scrolling
    setTimeout(() => {
      const contactSection = document.querySelector("#contact");
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  if (!service) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Navbar />
        <div className="py-12 flex-1">
          <div className="container max-w-4xl">
            <h1 className="text-3xl font-bold mb-4">Service Not Found</h1>
            <p className="mb-6">The service you're looking for doesn't exist.</p>
            <Button onClick={() => navigate("/")}>Back to Home</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      <Breadcrumbs />
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#2d5f4f] to-[#1a3a2e] text-white py-12 pt-20">
        <div className="container max-w-4xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{service.title}</h1>
          <p className="text-xl text-gray-100">{service.subtitle}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        <div className="container max-w-4xl py-12">
          {/* Overview */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold mb-6">Overview</h2>
            <p className="text-lg text-gray-700 leading-relaxed">{service.description}</p>
          </section>

        {/* Benefits */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-6">Benefits</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {service.benefits.map((benefit, idx) => (
              <Card key={idx} className="p-4">
                <p className="text-gray-800">{benefit}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Process */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-6">Our Process</h2>
          <div className="space-y-4">
            {service.process.map((step, idx) => (
              <div key={idx} className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-[#d4a574] text-white rounded-full flex items-center justify-center font-bold">
                  {idx + 1}
                </div>
                <p className="text-gray-800 pt-1">{step}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-6">Why Choose Us</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {service.features.map((feature, idx) => (
              <div key={idx} className="flex gap-3">
                <div className="text-[#d4a574] text-xl">✓</div>
                <p className="text-gray-800">{feature}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Social Sharing */}
        <section className="mb-12 pb-8 border-b border-gray-200">
          <SocialShareButtons 
            title={service.title}
            url={window.location.href}
            description={service.description}
          />
        </section>

        {/* CTA */}
        <section className="bg-[#f5e6d3] rounded-lg p-8 mb-12 text-center">
          <h3 className="text-2xl font-bold text-[#2d5f4f] mb-4">{service.cta}</h3>
          <p className="text-gray-700 mb-6">
            Contact 2B Landscaping today for a free consultation and quote.
          </p>
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#d4a574] hover:bg-[#c49560] text-white px-8 py-3 text-lg"
          >
            Contact Us
          </Button>
        </section>

        {/* Related Services - Internal Linking for SEO */}
        {service.relatedServices.length > 0 && (
          <section className="bg-gray-50 rounded-lg p-8 mb-12">
            <h2 className="text-3xl font-bold mb-2">Explore Related Services</h2>
            <p className="text-gray-600 mb-8">Enhance your project with our complementary landscaping services.</p>
            <div className="grid md:grid-cols-3 gap-6">
              {service.relatedServices.map((relatedId) => {
                const relatedService = servicePages[relatedId];
                return (
                  <Card
                    key={relatedId}
                    className="p-6 cursor-pointer hover:shadow-xl transition-all hover:border-amber-300 border-2 border-transparent"
                    onClick={() => {
                      navigate(`/services/${relatedId}`);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <h3 className="font-bold text-lg mb-3 text-gray-900">{relatedService.subtitle}</h3>
                    <p className="text-sm text-gray-600 mb-6 leading-relaxed">{relatedService.description.substring(0, 100)}...</p>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="w-full border-amber-600 text-amber-600 hover:bg-amber-50"
                    >
                      View {relatedService.subtitle}
                    </Button>
                  </Card>
                );
              })}
            </div>
          </section>
        )}
        </div>
      </div>
      <ServiceRequestModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        selectedService={service?.title}
      />
      <Footer />
    </div>
  );
}
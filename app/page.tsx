"use client"

import { useRef, useState, useEffect } from "react"
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Menu, X, Instagram, Linkedin, Mail, Check, ChevronLeft, ChevronRight, ArrowDown } from "lucide-react"
import ProjectCard from "@/components/project-card"
import Navbar from "@/components/navbar"
import FiverrLogo from "@/components/fiverr-logo"
import Toast from "@/components/toast"
import { sendEmail } from "@/lib/actions"
import { Project, projects } from "@/data/projects"
import ProjectAvailabilityCapsule from "@/components/project-availability-capsule"

import { socialLinks } from "@/data/social-links"
import { siteConfig } from "@/data/site-config"
import dynamic from "next/dynamic"
import CountryCodeDropdown from "@/components/country-code-dropdown"
import MarqueeDivider from "@/components/marquee-divider"
import { pricingTiers } from "@/lib/pricingData"

// Below-fold components — dynamically imported to reduce initial bundle
const InfiniteTestimonialCarousel = dynamic(
  () => import("@/components/infinite-testimonial-carousel"),
  { loading: () => <div className="h-48" />, ssr: false }
)
const Timeline = dynamic(
  () => import("@/components/timeline").then((m) => ({ default: m.Timeline })),
  { loading: () => <div className="h-48" />, ssr: false }
)
const ProjectGallery = dynamic(
  () => import("@/components/project-gallery"),
  { loading: () => <div className="h-48" />, ssr: false }
)
const ServicesSection = dynamic(
  () => import("@/components/services-unfold"),
  { loading: () => <div className="h-48" />, ssr: false }
)
const PricingSection = dynamic(
  () => import("@/components/pricing-section"),
  { loading: () => <div className="h-[700px] md:h-[640px]" />, ssr: false }
)


// Icon mapping for dynamic icon rendering
const iconMap = {
  Instagram,
  Linkedin,
  Mail,
  FiverrLogo,
}

// Phone digit length ranges per country code [min, max]
const phoneDigitRanges: Record<string, [number, number]> = {
  "+1": [10, 10], "+44": [10, 10], "+91": [10, 10], "+86": [11, 11],
  "+81": [10, 11], "+49": [10, 11], "+33": [9, 9], "+39": [9, 11],
  "+34": [9, 9], "+61": [9, 9], "+7": [10, 10], "+82": [9, 10],
  "+55": [10, 11], "+52": [10, 10], "+31": [9, 9], "+46": [7, 13],
  "+47": [8, 8], "+41": [9, 9], "+48": [9, 9], "+27": [9, 9],
  "+971": [9, 9], "+65": [8, 8], "+60": [9, 10], "+66": [9, 9],
  "+62": [5, 12], "+63": [10, 10], "+84": [9, 10], "+64": [8, 10],
  "+20": [10, 10],
}

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

const isValidPhone = (phone: string, countryCode: string) => {
  const digits = phone.replace(/\D/g, "")
  const [min, max] = phoneDigitRanges[countryCode] ?? [7, 15]
  return digits.length >= min && digits.length <= max
}

// Multi-step form types
type Service = "App Development" | "Web Development" | "AI Model Development" | "Logo and Branding Design"

interface FormData {
  name: string
  email: string
  countryCode: string
  phone: string
  details: string
  currency: string
  budget: string
  selectedPackage: string
  services: Service[]
}

// Currency Dropdown Component (matching CountryCodeDropdown style)
function CurrencyDropdown({ value, onChange }: { value: string; onChange: (currency: string) => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const [buttonRect, setButtonRect] = useState<DOMRect | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const currencies = [
    { code: "USD", name: "US Dollar", symbol: "$" },
    { code: "EUR", name: "Euro", symbol: "€" },
    { code: "GBP", name: "British Pound", symbol: "£" },
    { code: "JPY", name: "Japanese Yen", symbol: "¥" },
    { code: "AUD", name: "Australian Dollar", symbol: "A$" },
    { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
    { code: "INR", name: "Indian Rupee", symbol: "₹" },
    { code: "CNY", name: "Chinese Yuan", symbol: "¥" },
    { code: "AED", name: "UAE Dirham", symbol: "د.إ" },
  ]

  const selectedCurrency = currencies.find((c) => c.code === value)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      setButtonRect(buttonRef.current.getBoundingClientRect())
    }
  }, [isOpen])

  const handleSelect = (code: string) => {
    onChange(code)
    setIsOpen(false)
  }

  return (
    <div ref={dropdownRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-[#151515] border border-[#252525] rounded-xl text-[#EAEFFF] text-left flex items-center justify-between hover:border-[#353535] transition-colors focus:outline-none focus:ring-2 focus:ring-[#EAEFFF]/20"
      >
        <span className="flex items-center gap-2">
          {selectedCurrency ? (
            <>
              <span className="font-medium">{selectedCurrency.symbol}</span>
              <span className="text-[#EAEFFF]/80">{selectedCurrency.code}</span>
            </>
          ) : (
            <span className="text-[#EAEFFF]/60">Select currency</span>
          )}
        </span>
        <motion.svg
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="w-5 h-5 text-[#EAEFFF]/60"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </motion.svg>
      </button>

      {isOpen && buttonRect && typeof window !== 'undefined' && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              top: `${buttonRect.bottom + 8}px`,
              left: `${buttonRect.left}px`,
              width: `${buttonRect.width}px`,
              zIndex: 9999,
              maxHeight: '320px',
            }}
            className="bg-[#151515] border border-[#252525] rounded-xl shadow-2xl overflow-hidden"
          >
            <div data-lenis-prevent className="max-h-64 overflow-y-auto custom-scrollbar">
              {currencies.map((currency) => (
                <button
                  key={currency.code}
                  type="button"
                  onClick={() => handleSelect(currency.code)}
                  className={`w-full px-4 py-3 text-left hover:bg-[#1a1a1a] transition-colors flex items-center gap-3 ${
                    value === currency.code ? 'bg-[#1a1a1a]' : ''
                  }`}
                >
                  <span className="text-xl font-medium">{currency.symbol}</span>
                  <div className="flex-1">
                    <div className="text-[#EAEFFF] font-medium">{currency.name}</div>
                    <div className="text-[#EAEFFF]/60 text-sm">{currency.code}</div>
                  </div>
                  {value === currency.code && (
                    <svg
                      className="w-5 h-5 text-[#EAEFFF]"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #151515;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #252525;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #353535;
        }
      `}</style>
    </div>
  )
}

// Package Dropdown Component (matching CurrencyDropdown style)
function PackageDropdown({ value, onChange }: { value: string; onChange: (pkg: string) => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const [buttonRect, setButtonRect] = useState<DOMRect | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      setButtonRect(buttonRef.current.getBoundingClientRect())
    }
  }, [isOpen])

  const handleSelect = (pkg: string) => {
    onChange(pkg)
    setIsOpen(false)
  }

  return (
    <div ref={dropdownRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-[#151515] border border-[#252525] rounded-xl text-[#EAEFFF] text-left flex items-center justify-between hover:border-[#353535] transition-colors focus:outline-none focus:ring-2 focus:ring-[#EAEFFF]/20"
      >
        <span className="flex items-center gap-2">
          {value ? (
            <>
              <span className="font-bold">{value}</span>
              <span className="font-normal text-[#EAEFFF]/80">package</span>
            </>
          ) : (
            <span className="text-[#EAEFFF]/60">Select package</span>
          )}
        </span>
        <motion.svg
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="w-5 h-5 text-[#EAEFFF]/60"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </motion.svg>
      </button>

      {isOpen && buttonRect && typeof window !== 'undefined' && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              top: `${buttonRect.bottom + 8}px`,
              left: `${buttonRect.left}px`,
              width: `${buttonRect.width}px`,
              zIndex: 9999,
            }}
            className="bg-[#151515] border border-[#252525] rounded-xl shadow-2xl overflow-hidden"
          >
            {pricingTiers.map((tier) => (
              <button
                key={tier.name}
                type="button"
                onClick={() => handleSelect(tier.name)}
                className={`w-full px-4 py-3 text-left hover:bg-[#1a1a1a] transition-colors flex items-center justify-between gap-3 ${
                  value === tier.name ? 'bg-[#1a1a1a]' : ''
                }`}
              >
                <div>
                  <div>
                    <span className="text-[#EAEFFF] font-bold">{tier.name}</span>{" "}
                    <span className="text-[#EAEFFF]/80 font-normal">package</span>
                  </div>
                  <div className="text-[#EAEFFF]/60 text-sm">{tier.priceFrom}</div>
                </div>
                {value === tier.name && (
                  <svg
                    className="w-5 h-5 text-[#EAEFFF] shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  )
}

// Embedded MultiStepForm component
function EmbeddedMultiStepForm({ onComplete, initialPackage }: { onComplete?: () => void; initialPackage?: string }) {
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formStatus, setFormStatus] = useState<{
    type: "success" | "error" | null
    message: string
  }>({
    type: null,
    message: "",
  })
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")


  const isPackageMode = Boolean(initialPackage)

  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    countryCode: "+1",
    phone: "",
    details: "",
    currency: "USD",
    budget: "",
    selectedPackage: initialPackage ?? "",
    services: [],
  })

  const services: Service[] = ["App Development", "Web Development", "AI Model Development", "Logo and Branding Design"]

  // Validation functions for each step
  const isStep1Valid = () => {
    return formData.services.length > 0
  }

  const isStep2Valid = () => {
    return (
      formData.name.trim() !== "" &&
      isValidEmail(formData.email) &&
      isValidPhone(formData.phone, formData.countryCode) &&
      formData.details.trim().length >= 50
    )
  }

  const isStep3Valid = () => {
    return isPackageMode
      ? formData.selectedPackage.trim() !== ""
      : formData.budget.trim() !== ""
  }

  const isCurrentStepValid = () => {
    switch (step) {
      case 1:
        return isStep1Valid()
      case 2:
        return isStep2Valid()
      case 3:
        return isStep3Valid()
      default:
        return false
    }
  }

  const toggleService = (service: Service) => {
    setFormData((prev) => {
      if (prev.services.includes(service)) {
        return {
          ...prev,
          services: prev.services.filter((s) => s !== service),
        }
      } else {
        return {
          ...prev,
          services: [...prev.services, service],
        }
      }
    })
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    if (name === "phone") {
      setFormData((prev) => ({ ...prev, phone: value.replace(/\D/g, "") }))
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setFormStatus({ type: null, message: "" })

    try {
      // Format the services and other data for the email
      const emailData = {
        name: formData.name,
        email: formData.email,
        message: `
Services: ${formData.services.join(", ")}
Phone: ${formData.countryCode} ${formData.phone}
${isPackageMode ? `Chosen Package: ${formData.selectedPackage} package` : `Budget: ${formData.currency} ${formData.budget}`}

Project Details:
${formData.details}
        `,
      }

      await sendEmail(emailData)

      // Show toast notification
      setToastMessage("Your project inquiry has been submitted! We'll get back to you soon.")
      setShowToast(true)

      // Reset form data
      setFormData({
        name: "",
        email: "",
        countryCode: "+1",
        phone: "",
        details: "",
        currency: "USD",
        budget: "",
        selectedPackage: initialPackage ?? "",
        services: [],
      })
      setStep(1)

      // Close the modal if onComplete is provided
      if (onComplete) {
        setTimeout(() => {
          onComplete()
        }, 1000)
      }
    } catch (error) {
      setFormStatus({
        type: "error",
        message:
          "There was an issue submitting your form. Please try again or contact us directly at sculptvisions@gmail.com",
      })
      setIsSubmitting(false)
    }
  }

  const nextStep = () => {
    if (!isCurrentStepValid()) {
      let errorMessage = ""
      switch (step) {
        case 1:
          errorMessage = "Please select at least one service"
          break
        case 2: {
          if (!formData.name.trim()) errorMessage = "Please enter your name"
          else if (!isValidEmail(formData.email)) errorMessage = "Please enter a valid email address"
          else if (!isValidPhone(formData.phone, formData.countryCode)) errorMessage = "Please enter a valid phone number for the selected country code"
          else if (formData.details.trim().length < 50) errorMessage = `Project details must be at least 50 characters (${formData.details.trim().length}/50)`
          else errorMessage = "Please fill in all required fields"
          break
        }
        case 3:
          errorMessage = isPackageMode ? "Please select a package" : "Please enter your budget"
          break
      }
      setFormStatus({
        type: "error",
        message: errorMessage,
      })
      return
    }

    setFormStatus({ type: null, message: "" })
    setStep(step + 1)
  }

  const prevStep = () => {
    setFormStatus({ type: null, message: "" })
    setStep(step - 1)
  }

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= 1 ? "bg-[#EAEFFF] text-[#101010]" : "bg-[#252525] text-[#EAEFFF]"
            }`}
          >
            {step > 1 ? <Check className="h-4 w-4" /> : "1"}
          </div>
          <div className={`h-[2px] w-12 ${step > 1 ? "bg-[#EAEFFF]" : "bg-[#252525]"}`}></div>
        </div>
        <div className="flex items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= 2 ? "bg-[#EAEFFF] text-[#101010]" : "bg-[#252525] text-[#EAEFFF]"
            }`}
          >
            {step > 2 ? <Check className="h-4 w-4" /> : "2"}
          </div>
          <div className={`h-[2px] w-12 ${step > 2 ? "bg-[#EAEFFF]" : "bg-[#252525]"}`}></div>
        </div>
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center ${
            step >= 3 ? "bg-[#EAEFFF] text-[#101010]" : "bg-[#252525] text-[#EAEFFF]"
          }`}
        >
          3
        </div>
      </div>

      <form onSubmit={(e) => e.preventDefault()}>
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <p className="mb-6 text-[#EAEFFF]/70">
                Select the services you're interested in. You can choose multiple options.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {services.map((service) => (
                  <div
                    key={service}
                    onClick={() => toggleService(service)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      formData.services.includes(service)
                        ? "border-[#EAEFFF] bg-[#EAEFFF]/10"
                        : "border-[#252525] hover:border-[#EAEFFF]/50"
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`w-5 h-5 rounded-full border mr-3 flex items-center justify-center ${
                          formData.services.includes(service)
                            ? "border-[#EAEFFF] bg-[#EAEFFF]"
                            : "border-[#454545]"
                        }`}
                      >
                        {formData.services.includes(service) && <Check className="h-3 w-3 text-[#101010]" />}
                      </div>
                      <span>{service}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">
                  Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-[#151515] border border-[#252525] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EAEFFF]/20 focus:border-[#353535] transition-colors text-[#EAEFFF]"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-[#151515] border border-[#252525] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EAEFFF]/20 focus:border-[#353535] transition-colors text-[#EAEFFF]"
                />
              </div>

              <div className="grid grid-cols-5 gap-4">
                <div className="col-span-2">
                  <label htmlFor="countryCode" className="block text-sm font-medium mb-2">
                    Country Code
                  </label>
                  <CountryCodeDropdown
                    value={formData.countryCode}
                    onChange={(code) => setFormData((prev) => ({ ...prev, countryCode: code }))}
                  />
                </div>
                <div className="col-span-3">
                  <label htmlFor="phone" className="block text-sm font-medium mb-2">
                    Phone Number <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    pattern="[0-9]*"  
                    inputMode="numeric"
                    className="w-full px-4 py-3 bg-[#151515] border border-[#252525] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EAEFFF]/20 focus:border-[#353535] transition-colors text-[#EAEFFF]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="details" className="block text-sm font-medium mb-2">
                  Project Details <span className="text-red-400">*</span>
                </label>
                <textarea
                  id="details"
                  name="details"
                  value={formData.details}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Tell us about your project: what you're building, who it's for, and what you need from us."
                  className="w-full px-4 py-3 bg-[#151515] border border-[#252525] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EAEFFF]/20 focus:border-[#353535] transition-colors resize-none text-[#EAEFFF]"
                />
                <div className="flex justify-end mt-1">
                  <span className={`text-xs ${formData.details.trim().length < 50 ? "text-red-400/70" : "text-[#EAEFFF]/40"}`}>
                    {formData.details.trim().length}/50 min
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              {isPackageMode ? (
                <div className="mb-6">
                  <label htmlFor="selectedPackage" className="block text-sm font-medium mb-2">
                    Chosen Package <span className="text-red-400">*</span>
                  </label>
                  <PackageDropdown
                    value={formData.selectedPackage}
                    onChange={(pkg) => setFormData((prev) => ({ ...prev, selectedPackage: pkg }))}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label htmlFor="currency" className="block text-sm font-medium mb-2">
                      Currency
                    </label>
                    <CurrencyDropdown
                      value={formData.currency}
                      onChange={(currency) => setFormData((prev) => ({ ...prev, currency }))}
                    />
                  </div>
                  <div>
                    <label htmlFor="budget" className="block text-sm font-medium mb-2">
                      Budget <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      id="budget"
                      name="budget"
                      value={formData.budget}
                      onChange={handleChange}
                      required
                      pattern="[0-9,]*"
                      inputMode="numeric"
                      placeholder="2,000"
                      className="w-full px-4 py-3 bg-[#151515] border border-[#252525] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EAEFFF]/20 focus:border-[#353535] transition-colors text-[#EAEFFF]"
                    />
                  </div>
                </div>
              )}

              <div className="bg-[#101010] p-4 rounded-xl mb-6">
                <h4 className="font-medium mb-2">Review Your Information</h4>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="opacity-70">Name:</span> {formData.name}
                  </p>
                  <p>
                    <span className="opacity-70">Email:</span> {formData.email}
                  </p>
                  <p>
                    <span className="opacity-70">Phone:</span> {formData.countryCode} {formData.phone}
                  </p>
                  <p>
                    <span className="opacity-70">Services:</span> {formData.services.join(", ")}
                  </p>
                  <p>
                    <span className="opacity-70">{isPackageMode ? "Chosen Package:" : "Budget:"}</span>{" "}
                    {isPackageMode ? `${formData.selectedPackage} package` : `${formData.currency} ${formData.budget}`}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {formStatus.type && (
          <div
          className={`p-4 rounded-xl mb-6 ${
              formStatus.type === "success" ? "bg-green-900/20 text-green-400" : "bg-red-900/20 text-red-400"
            }`}
          >
            {formStatus.message}
          </div>
        )}

        {step === 3 && (
          <p className="mt-6 text-xs text-[#EAEFFF]/50">
            By submitting, you agree to our{" "}
            <Link href="/privacy-policy" target="_blank" className="underline underline-offset-2 hover:text-[#EAEFFF]">Privacy Policy</Link>
            {" "}and{" "}
            <Link href="/terms-and-conditions" target="_blank" className="underline underline-offset-2 hover:text-[#EAEFFF]">Terms</Link>.
          </p>
        )}

        <div className="flex justify-between mt-8">
          {step > 1 ? (
            <button
              type="button"
              onClick={prevStep}
              className="px-6 py-2 border border-[#252525] rounded-full hover:border-[#EAEFFF] transition-colors"
            >
              Back
            </button>
          ) : (
            <div></div>
          )}
          {step < 3 ? (
            <button
              type="button"
              onClick={nextStep}
              disabled={!isCurrentStepValid()}
              className={`px-6 py-2 rounded-full transition-colors ${
                isCurrentStepValid()
                  ? "bg-[#EAEFFF] text-[#101010] hover:bg-[#EAEFFF]/90"
                  : "bg-[#252525] text-[#EAEFFF]/50 cursor-not-allowed"
              }`}
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || !isCurrentStepValid()}
              className={`px-6 py-2 rounded-full transition-colors ${
                !isSubmitting && isCurrentStepValid()
                  ? "bg-[#EAEFFF] text-[#101010] hover:bg-[#EAEFFF]/90"
                  : "bg-[#252525] text-[#EAEFFF]/50 cursor-not-allowed"
              }`}
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          )}
        </div>
      </form>

      {/* Toast notification */}
      <Toast show={showToast} message={toastMessage} onClose={() => setShowToast(false)} />
    </>
  )
}

export default function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const [showServiceForm, setShowServiceForm] = useState(false)
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null)
  const [showCalModal, setShowCalModal] = useState(false)
  const [showConnectModal, setShowConnectModal] = useState(false)
  const [currentProjectPage, setCurrentProjectPage] = useState(0)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [currentHeroImage, setCurrentHeroImage] = useState(0)
  const [currentFlowStep, setCurrentFlowStep] = useState('kickoff')
  const { scrollYProgress } = useScroll()
  const headerRef = useRef<HTMLElement | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95])

  // Hero image carousel
  const heroImages = ['/images/heroimage_1.png', '/images/heroimage_2.png']
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroImage((prev) => (prev + 1) % heroImages.length)
    }, 10000) // Change every 10 seconds
    
    return () => clearInterval(interval)
  }, [])

  // Projects pagination logic
  const PROJECTS_PER_PAGE = 4
  
  // Reverse the projects array to show newest first
  const reversedProjects = [...projects].reverse()
  const totalPages = Math.ceil(reversedProjects.length / PROJECTS_PER_PAGE)
  const startIndex = currentProjectPage * PROJECTS_PER_PAGE
  const endIndex = startIndex + PROJECTS_PER_PAGE
  const currentProjects = reversedProjects.slice(startIndex, endIndex)
  
  const nextProjectPage = () => {
    if (currentProjectPage < totalPages - 1) {
      setCurrentProjectPage(currentProjectPage + 1)
    }
  }
  
  const prevProjectPage = () => {
    if (currentProjectPage > 0) {
      setCurrentProjectPage(currentProjectPage - 1)
    }
  }

  // Handle video loading
  useEffect(() => {
    const video = videoRef.current
    if (video) {
      const handleLoadedData = () => setVideoError(false)
      const handleError = () => setVideoError(true)

      video.addEventListener("loadeddata", handleLoadedData)
      video.addEventListener("error", handleError)

      return () => {
        video.removeEventListener("loadeddata", handleLoadedData)
        video.removeEventListener("error", handleError)
      }
    }
  }, [])

  const openServiceForm = () => {
    setShowServiceForm(true)
    document.body.style.overflow = "hidden"
  }

  const closeServiceForm = () => {
    setShowServiceForm(false)
    setSelectedPackage(null)
    document.body.style.overflow = "auto"
  }

  const openServiceFormWithPackage = (packageName: string) => {
    setSelectedPackage(packageName)
    openServiceForm()
  }

  const openCalModal = () => {
    setShowCalModal(true)
    document.body.style.overflow = "hidden"
    
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const embedContainer = document.getElementById('my-cal-inline')
        if (embedContainer) {
          embedContainer.innerHTML = ''
        }

        const initCalEmbed = () => {
          const script = document.createElement('script')
          script.innerHTML = `
            (function (C, A, L) { 
              let p = function (a, ar) { a.q.push(ar); }; 
              let d = C.document; 
              C.Cal = C.Cal || function () { 
                let cal = C.Cal; 
                let ar = arguments; 
                if (!cal.loaded) { 
                  cal.ns = {}; 
                  cal.q = cal.q || []; 
                  d.head.appendChild(d.createElement("script")).src = A; 
                  cal.loaded = true; 
                } 
                if (ar[0] === L) { 
                  const api = function () { p(api, arguments); }; 
                  const namespace = ar[1]; 
                  api.q = api.q || []; 
                  if(typeof namespace === "string"){
                    cal.ns[namespace] = cal.ns[namespace] || api;
                    p(cal.ns[namespace], ar);
                    p(cal, ["initNamespace", namespace]);
                  } else p(cal, ar); 
                  return;
                } 
                p(cal, ar); 
              }; 
            })(window, "https://app.cal.com/embed/embed.js", "init");
            
            Cal("init", "new-project", {origin:"https://app.cal.com"});

            Cal.ns["new-project"]("inline", {
              elementOrSelector:"#my-cal-inline",
              config: {
                "layout":"column_view",
                "theme": "dark"
              },
              calLink: "sculptvisions/new-project",
            });

            Cal.ns["new-project"]("ui", {
              "cssVarsPerTheme":{
                "light":{"cal-brand":"#101010"},
                "dark":{"cal-brand":"#eaefff"}
              },
              "hideEventTypeDetails":true,
              "layout":"column_view",
              "styles": {
                "branding": {
                  "brandColor": "#eaefff"
                }
              }
            });

            setTimeout(() => {
              const style = document.createElement('style');
              style.textContent = \`
                #my-cal-inline * {
                  box-sizing: border-box;
                }
                #my-cal-inline iframe {
                  width: 100% !important;
                  height: 100% !important;
                  min-height: 600px !important;
                }
                .cal-embed {
                  height: 100% !important;
                  overflow: visible !important;
                }
                .cal-embed .cal-embed-body {
                  height: auto !important;
                  min-height: 100% !important;
                  overflow: visible !important;
                }
                [data-cal-embed] {
                  position: relative !important;
                  height: 100% !important;
                  overflow: visible !important;
                }
                .cal-booking-form,
                .cal-confirm-details,
                .cal-event-details {
                  max-height: none !important;
                  overflow: visible !important;
                }
              \`;
              document.head.appendChild(style);
            }, 1000);
          `
          
          try {
            eval(script.innerHTML)
          } catch (error) {
            console.error('Cal.com embed error:', error)
            if (embedContainer) {
              embedContainer.innerHTML = `
                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 2rem; text-align: center;">
                  <h3 style="color: #EAEFFF; margin-bottom: 1rem;">Unable to load booking calendar</h3>
                  <p style="color: #EAEFFF; opacity: 0.7; margin-bottom: 2rem;">Please book directly on our calendar:</p>
                  <a href="https://cal.com/sculptvisions/new-project" target="_blank" rel="noopener noreferrer" style="background: #EAEFFF; color: #101010; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
                    Book on Cal.com →
                  </a>
                </div>
              `
            }
          }
        }

        initCalEmbed()
      }
    }, 500)
  }

  const closeCalModal = () => {
    setShowCalModal(false)
    document.body.style.overflow = "auto"
  }

  const openConnectModal = () => {
    setShowConnectModal(true)
    document.body.style.overflow = "hidden"
    
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const embedContainer = document.getElementById('my-cal-connect-inline')
        if (embedContainer) {
          embedContainer.innerHTML = ''
        }

        const initCalEmbed = () => {
          const script = document.createElement('script')
          script.innerHTML = `
            (function (C, A, L) { 
              let p = function (a, ar) { a.q.push(ar); }; 
              let d = C.document; 
              C.Cal = C.Cal || function () { 
                let cal = C.Cal; 
                let ar = arguments; 
                if (!cal.loaded) { 
                  cal.ns = {}; 
                  cal.q = cal.q || []; 
                  d.head.appendChild(d.createElement("script")).src = A; 
                  cal.loaded = true; 
                } 
                if (ar[0] === L) { 
                  const api = function () { p(api, arguments); }; 
                  const namespace = ar[1]; 
                  api.q = api.q || []; 
                  if(typeof namespace === "string"){
                    cal.ns[namespace] = cal.ns[namespace] || api;
                    p(cal.ns[namespace], ar);
                    p(cal, ["initNamespace", namespace]);
                  } else p(cal, ar); 
                  return;
                } 
                p(cal, ar); 
              }; 
            })(window, "https://app.cal.com/embed/embed.js", "init");
            
            Cal("init", "new-connection", {origin:"https://app.cal.com"});

            Cal.ns["new-connection"]("inline", {
              elementOrSelector:"#my-cal-connect-inline",
              config: {
                "layout":"column_view",
                "theme": "dark"
              },
              calLink: "sculptvisions/new-connection",
            });

            Cal.ns["new-connection"]("ui", {
              "cssVarsPerTheme":{
                "light":{"cal-brand":"#101010"},
                "dark":{"cal-brand":"#eaefff"}
              },
              "hideEventTypeDetails":false,
              "layout":"column_view",
              "styles": {
                "branding": {
                  "brandColor": "#eaefff"
                }
              }
            });

            setTimeout(() => {
              const style = document.createElement('style');
              style.textContent = \`
                #my-cal-connect-inline {
                  background-color: #151515 !important;
                }
                #my-cal-connect-inline * {
                  box-sizing: border-box;
                }
                #my-cal-connect-inline iframe {
                  width: 100% !important;
                  height: 100% !important;
                  min-height: 100% !important;
                  background-color: transparent !important;
                }
                #my-cal-connect-inline .cal-embed {
                  height: 100% !important;
                  min-height: 100% !important;
                  overflow: hidden !important;
                  background-color: transparent !important;
                }
                #my-cal-connect-inline [data-cal-embed] {
                  position: relative !important;
                  height: 100% !important;
                  min-height: 100% !important;
                  overflow: hidden !important;
                  background-color: transparent !important;
                }
              \`;
              document.head.appendChild(style);
            }, 1000);
          `
          
          try {
            eval(script.innerHTML)
          } catch (error) {
            console.error('Cal.com embed error:', error)
            if (embedContainer) {
              embedContainer.innerHTML = '<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 2rem; text-align: center;"><h3 style="color: #EAEFFF; margin-bottom: 1rem;">Unable to load booking calendar</h3><p style="color: #EAEFFF; opacity: 0.7; margin-bottom: 2rem;">Please book directly on our calendar:</p><a href="https://cal.com/sculptvisions/new-connection" target="_blank" rel="noopener noreferrer" style="background: #EAEFFF; color: #101010; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">Book on Cal.com →</a></div>'
            }
          }
        }

        initCalEmbed()
      }
    }, 500)
  }

  const closeConnectModal = () => {
    setShowConnectModal(false)
    document.body.style.overflow = "auto"
  }

  const openLetsBuild = () => {
    if (siteConfig.availabilityCapsule.acceptingProjects) {
      openCalModal()
    } else {
      openServiceForm()
    }
  }

  const renderSocialIcon = (link: (typeof socialLinks)[0]) => {
    const IconComponent = iconMap[link.icon as keyof typeof iconMap]
    if (!IconComponent) return null

    return (
      <Link
        key={link.id}
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className="hover:opacity-70 transition-opacity"
        aria-label={link.ariaLabel}
      >
        <IconComponent className="h-5 w-5" />
      </Link>
    )
  }

  const renderMobileSocialIcon = (link: (typeof socialLinks)[0]) => {
    const IconComponent = iconMap[link.icon as keyof typeof iconMap]
    if (!IconComponent) return null

    return (
      <Link
        key={link.id}
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className="hover:opacity-70 transition-opacity"
        aria-label={link.ariaLabel}
      >
        <IconComponent className="h-6 w-6" />
      </Link>
    )
  }

  return (
    <>
      {/* Floating Header */}
      <Navbar onLetsBuildClick={openLetsBuild} />

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-[#101010]/95 backdrop-blur-md z-40 flex items-center justify-center"
          onClick={() => setIsMenuOpen(false)}
        >
          <div className="flex flex-col items-center space-y-8 text-2xl">
            <div className="flex items-center space-x-6">
              {socialLinks.map(renderMobileSocialIcon)}
            </div>
          </div>
        </motion.div>
      )}

      {/* Cal.com Modal */}
      <AnimatePresence>
        {showCalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={closeCalModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#151515] rounded-3xl w-full max-w-4xl h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center p-6 border-b border-[#252525]">
                <h3 className="text-xl font-bold">Let's Build!</h3>
                <button onClick={closeCalModal} className="hover:opacity-70 transition-opacity" title="Close">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="h-[calc(100%-88px)] overflow-hidden">
                <div 
                  style={{
                    width:'100%', 
                    height:'100%', 
                    overflow:'auto',
                    overflowX: 'hidden',
                    overflowY: 'auto',
                    position: 'relative',
                    contain: 'layout style paint'
                  }} 
                  id="my-cal-inline"
                  className="rounded-xl bg-white scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
                >
                  <div style={{
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%', 
                    padding: '2rem', 
                    textAlign: 'center',
                    minHeight: '400px'
                  }}>
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#EAEFFF] mb-4"></div>
                    <h3 style={{color: '#EAEFFF', marginBottom: '1rem'}}>Loading your booking calendar...</h3>
                    <p style={{color: '#EAEFFF', opacity: 0.7}}>This will just take a moment</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Connect Modal */}
      <AnimatePresence>
        {showConnectModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={closeConnectModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#151515] rounded-3xl w-full max-w-4xl overflow-hidden"
              style={{ height: '80vh' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center p-6 border-b border-[#252525]">
                <h3 className="text-xl font-bold">Let's Connect!</h3>
                <button onClick={closeConnectModal} className="hover:opacity-70 transition-opacity" title="Close">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div style={{ height: 'calc(100% - 88px)', overflow: 'hidden' }}>
                <div 
                  style={{
                    width:'100%', 
                    height:'100%', 
                    overflow:'hidden',
                    position: 'relative',
                    backgroundColor: '#151515'
                  }} 
                  id="my-cal-connect-inline"
                >
                  <div style={{
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%', 
                    padding: '2rem', 
                    textAlign: 'center',
                    minHeight: '400px',
                    backgroundColor: '#151515'
                  }}>
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#EAEFFF] mb-4"></div>
                    <h3 style={{color: '#EAEFFF', marginBottom: '1rem'}}>Loading your booking calendar...</h3>
                    <p style={{color: '#EAEFFF', opacity: 0.7}}>This will just take a moment</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Service Form Modal */}
      {showServiceForm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div data-lenis-prevent className="bg-[#151515] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-[#252525]">
              <h3 className="text-xl font-bold">Request Services</h3>
              <button onClick={closeServiceForm} className="hover:opacity-70 transition-opacity" title="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            {!siteConfig.availabilityCapsule.acceptingProjects && (
              <div className="mx-6 mt-6 p-4 bg-[#252525] rounded-xl text-sm text-[#EAEFFF]/70 leading-relaxed">
                We're fully booked right now, but we'd love to hear about your project. Send us the details and we'll reach out as soon as a slot opens up.
              </div>
            )}
            <div className="p-6">
              <EmbeddedMultiStepForm onComplete={closeServiceForm} initialPackage={selectedPackage ?? undefined} />
            </div>
          </div>
        </div>
      )}

      <ProjectAvailabilityCapsule
        config={siteConfig.availabilityCapsule}
        heroRef={headerRef}
      />

      <main>
        {/* Hero Section */}
<section className="relative overflow-hidden flex flex-col items-center justify-center px-6 pt-32 pb-20 md:pt-48 md:pb-32" ref={headerRef}>
  
  {/* Background video */}
  <div className="absolute inset-0 z-0">
    {!videoError ? (
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        className="w-full h-full object-cover opacity-30"
      >
        <source src="/videos/sculpt-hero.webm" type="video/webm" />
        <source src={siteConfig.heroVideo} type="video/mp4" />
        <track kind="captions" srcLang="en" label="English" default />
      </video>
    ) : (
      <div className={`w-full h-full ${siteConfig.heroVideoFallback} opacity-30`} />
    )}
  </div>

  {/* ── TEXT BLOCK ── */}
  <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center text-center space-y-8">

    {/* Badge */}
<motion.div
  initial={{ opacity: 0, y: -16 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.05, duration: 0.5 }}
  className="inline-flex items-center gap-2 rounded-full border border-[#EAEFFF]/15 bg-[#EAEFFF]/5 px-3 py-1.5 text-sm text-[#EAEFFF]/70 backdrop-blur-sm"
>
  <span
    style={{
      display: 'inline-block',
      width: '8px',
      height: '8px',
      minWidth: '8px',
      minHeight: '8px',
      borderRadius: '50%',
      background: '#EAEFFF',
      boxShadow: '0 0 6px rgba(234,239,255,0.8)',
      verticalAlign: 'middle',
      position: 'relative',
      top: '-1.5px',
    }}
  />
  <span style={{ lineHeight: '1', verticalAlign: 'middle' }}>
    Trusted by founders in 🇳🇱 🇺🇸 🇦🇺 🇮🇳 🇬🇧
  </span>
</motion.div>

    {/* Headline — word-by-word fade + blur in */}
    <h1
      className="text-5xl font-medium tracking-tight sm:text-7xl md:text-8xl leading-[1.1]"
      style={{ color: '#EAEFFF' }}
    >
      {[
        { text: "Your" },
        { text: "app" },
        { text: "idea," },
        { text: "launch-ready", dim: true, breakAfter: true },
        { text: "in" },
        { text: "60" },
        { text: "days." },
      ].map((word, index) => (
        <span key={index}>
          <motion.span
            initial={{ opacity: 0, filter: "blur(8px)" }}
            animate={{ opacity: word.dim ? 0.4 : 1, filter: "blur(0px)" }}
            transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
            style={{ color: '#EAEFFF', display: "inline-block" }}
          >
            {word.text}
          </motion.span>
          {word.breakAfter ? <br /> : " "}
        </span>
      ))}
    </h1>

    {/* Subheadline — word-by-word fade in, no blur, right after the headline */}
    <p className="mx-auto max-w-2xl text-lg text-[#EAEFFF]/60 md:text-xl leading-relaxed">
      {"We design, build, and ship production-ready mobile apps and SaaS products, so you can start acquiring users, not managing developers."
        .split(" ")
        .map((word, index) => (
          <span key={index}>
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 1.2 + index * 0.04 }}
              style={{ display: "inline-block" }}
            >
              {word}
            </motion.span>{" "}
          </span>
        ))}
    </p>

    {/* CTAs */}
<motion.div
  initial={{ opacity: 0, y: 16 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 2.4, duration: 0.6 }}
  className="flex flex-col sm:flex-row items-center justify-center gap-7"
>
  {/* Book a Call — outlined, fills on hover */}
  <button
    onClick={openCalModal}
    className="relative overflow-hidden border-2 border-[#EAEFFF] text-[#EAEFFF] px-8 py-4 rounded-full font-bold text-base hover:text-[#101010] group w-full sm:w-auto cursor-pointer transition-all duration-300 hover:scale-105"
  >
    <div className="absolute inset-0 bg-[#EAEFFF] transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out" />
    <span className="relative z-10 flex items-center justify-center gap-2">
      Book a Free Strategy Call
    </span>
  </button>


  {/* See How We Build — same hover treatment as the "Let's Connect!" CTA */}
  <button
    onClick={() => document.getElementById("flow")?.scrollIntoView({ behavior: "smooth" })}
    className="text-base font-normal underline hover:opacity-100 transition-all duration-300 relative inline-block group"
    style={{ color: '#EAEFFF', opacity: 0.5 }}
  >
    <span className="inline-flex items-center gap-1 group-hover:scale-110 group-active:scale-95 transition-transform duration-200">
      See How We Build
      <ArrowDown className="h-4 w-4" />
    </span>
    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#EAEFFF] transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"></span>
  </button>
</motion.div>
  </div>

  {/* ── FLOATING MOCKUPS ── */}
  <motion.div
  initial={{ opacity: 0, y: 30 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.4, duration: 0.8 }}
  className="hidden sm:block relative z-10 mt-32 md:mt-40 w-full max-w-5xl mx-auto px-4"
>
  <div className="relative mx-auto w-full" style={{ height: '420px' }}>

    {/* Left — Tab mockup */}
    <motion.div
      className="hidden sm:block absolute bottom-20 left-0 z-30"
      style={{ width: '38%' }}
      animate={{ y: [8, -4, 8] }}
      transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 0.5 }}
    >
      <Image
        src="/images/tab_mockup.webp"
        alt="Tablet app mockup"
        width={600}
        height={450}
        className="w-full h-auto object-contain drop-shadow-2xl"
        sizes="(max-width: 640px) 0px, (max-width: 1024px) 35vw, 360px"
        quality={85}
      />
    </motion.div>

    {/* Center — Desktop mockup (dominant, centered) */}
    <motion.div
      className="absolute bottom-0 left-0 z-20"
      style={{ width: '100%', transform: 'translateX(-50%)' }}
      animate={{ y: [0, -10, 0] }}
      transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
    >
      <Image
        src="/images/laptop_mockup.webp"
        alt="Desktop app mockup"
        width={1200}
        height={750}
        className="w-full h-auto object-contain drop-shadow-2xl"
        priority
        sizes="(max-width: 640px) 0px, (max-width: 1024px) 90vw, 900px"
        quality={85}
      />
    </motion.div>

    {/* Right — Phone mockup */}
    <motion.div
      className="hidden sm:block absolute bottom-0 right-0 z-30"
      style={{ width: '22%' }}
      animate={{ y: [-12, 8, -12] }}
      transition={{ repeat: Infinity, duration: 8, ease: "easeInOut", delay: 1 }}
    >
      <Image
        src="/images/mobile_mockup.webp"
        alt="Mobile app mockup"
        width={300}
        height={600}
        className="w-full h-auto object-contain drop-shadow-2xl"
        sizes="(max-width: 640px) 0px, (max-width: 1024px) 20vw, 210px"
        quality={85}
      />
    </motion.div>

  </div>
</motion.div>

  {/* Gradient overlay */}
  <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#101010] via-[#101010]/80 to-transparent z-20 pointer-events-none" />

</section>

        {/* Animated Divider - TESTIMONIALS */}
        <MarqueeDivider word="TESTIMONIALS" className="py-1" />
        <div className="text-center pb-8 -mt-4">
  <h2 className="text-[#EAEFFF]/50 text-3xl md:text-xxl font-medium">Real clients. Real results.</h2>
</div>
        {/* Testimonials Section */}
        <section id="testimonials" className="py-0 relative">
          <InfiniteTestimonialCarousel />
        </section>


                {/* Animated Divider - PROJECTS */}
                <MarqueeDivider word="PROJECTS" reverse className="py-10" />
        <div className="text-center pb-8 -mt-4">
  <h2 className="text-[#EAEFFF]/50 text-3xl md:text-xxl font-medium">Our best work. Shipped and live.</h2>
</div>
        {/* Projects Section */}
        <ProjectGallery />

        {/* Animated Divider - PRICING */}
        <MarqueeDivider word="PRICING" className="py-10" />
        <div className="text-center pb-8 -mt-4">
  <h2 className="text-[#EAEFFF]/50 text-3xl md:text-xxl font-medium">Simple, fixed-scope pricing.</h2>
</div>
        {/* Pricing Section */}
        <PricingSection onSelectPackage={openServiceFormWithPackage} />

        {/* Animated Divider - FLOW */}
        <MarqueeDivider word="FLOW" reverse className="py-12" />
<div className="text-center pb-8 -mt-4">
  <h2 className="text-[#EAEFFF]/50 text-3xl md:text-xxl font-medium">From idea to App Store. Our exact process.</h2>
</div>
{/* Flow Section — Timeline */}
<section id="flow" className="py-0 px-6 relative">

  <Timeline data={[
  {
    title: "Kickoff",
    content: (
      <div className="space-y-6 pb-4">
        <p className="text-[#EAEFFF]/70 text-2xl md:text-4xl leading-relaxed max-w-xl">
          We align on your vision, target users, core features, and revenue model. You get a clear scope document and project timeline before a single line of code is written.
        </p>
        <div className="flex flex-wrap gap-3 mt-6">
          {["Discovery call", "Scope doc", "Timeline", "Tech stack decision"].map((tag) => (
            <span key={tag} className="px-4 py-2 bg-[#EAEFFF]/5 border border-[#EAEFFF]/10 rounded-full text-[#EAEFFF]/50 text-base">
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "Advance Transfer",
    content: (
      <div className="space-y-6 pb-4">
        <p className="text-[#EAEFFF]/70 text-2xl md:text-4xl leading-relaxed max-w-xl">
          A 50% advance secures your slot in our build queue. Projects start from $3,000, you'll know the full cost upfront with no hidden fees, ever.
        </p>
        <div className="flex flex-wrap gap-3 mt-6">
          {["50% advance", "Fixed pricing", "Slot confirmed", "No hidden costs"].map((tag) => (
            <span key={tag} className="px-4 py-2 bg-[#EAEFFF]/5 border border-[#EAEFFF]/10 rounded-full text-[#EAEFFF]/50 text-base">
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "UX Design",
    content: (
      <div className="space-y-6 pb-4">
        <p className="text-[#EAEFFF]/70 text-2xl md:text-4xl leading-relaxed max-w-xl">
          We design every screen in Figma: flows, components, and a full design system. You review and approve before development begins. No surprises in the build phase.
        </p>
        <div className="flex flex-wrap gap-3 mt-6">
          {["Figma designs", "User flows", "Component system", "Your approval"].map((tag) => (
            <span key={tag} className="px-4 py-2 bg-[#EAEFFF]/5 border border-[#EAEFFF]/10 rounded-full text-[#EAEFFF]/50 text-base">
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "Development",
    content: (
      <div className="space-y-6 pb-4">
        <p className="text-[#EAEFFF]/70 text-2xl md:text-4xl leading-relaxed max-w-xl">
          We build with Flutter, Next.js, Supabase, and custom AI integrations. Weekly progress updates keep you in the loop. Production-ready code from day one.
        </p>
        <div className="flex flex-wrap gap-3 mt-6">
          {["Flutter", "Next.js", "Supabase", "AI integrations", "Weekly updates"].map((tag) => (
            <span key={tag} className="px-4 py-2 bg-[#EAEFFF]/5 border border-[#EAEFFF]/10 rounded-full text-[#EAEFFF]/50 text-base">
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "Deployment",
    content: (
      <div className="space-y-6 pb-4">
        <p className="text-[#EAEFFF]/70 text-2xl md:text-4xl leading-relaxed max-w-xl">
          We handle App Store and Play Store submissions, web hosting setup, domain configuration, and go-live support. Your product ships ready to acquire users.
        </p>
        <div className="flex flex-wrap gap-3 mt-6">
          {["App Store", "Play Store", "Web hosting", "Go-live support"].map((tag) => (
            <span key={tag} className="px-4 py-2 bg-[#EAEFFF]/5 border border-[#EAEFFF]/10 rounded-full text-[#EAEFFF]/50 text-base">
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "Handoff",
    content: (
      <div className="space-y-6 pb-4">
        <p className="text-[#EAEFFF]/70 text-2xl md:text-4xl leading-relaxed max-w-xl">
          Final payment clears and full code ownership transfers to you, no strings attached. Every build ships with 30 days of free post-launch support as you settle in.
        </p>
        <div className="flex flex-wrap gap-3 mt-6">
          {["Full ownership", "Code handoff", "Documentation", "30-day support"].map((tag) => (
            <span key={tag} className="px-4 py-2 bg-[#EAEFFF]/5 border border-[#EAEFFF]/10 rounded-full text-[#EAEFFF]/50 text-base">
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "Maintenance",
    content: (
      <div className="space-y-6 pb-4">
        <p className="text-[#EAEFFF]/70 text-2xl md:text-4xl leading-relaxed max-w-xl">
          The relationship doesn't end at handoff. Most clients move into a year-long app maintenance contract, from $250/month with your first month free, covering bug fixes, performance monitoring, and new feature releases so your app keeps running smoothly and keeps growing its user base.
        </p>
        <div className="flex flex-wrap gap-3 mt-6">
          {["1-year contract", "Bug fixes", "Performance monitoring", "Feature releases"].map((tag) => (
            <span key={tag} className="px-4 py-2 bg-[#EAEFFF]/5 border border-[#EAEFFF]/10 rounded-full text-[#EAEFFF]/50 text-base">
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "Marketing",
    content: (
      <div className="space-y-6 pb-4">
        <span className="inline-block px-3 py-1 border border-[#EAEFFF]/25 rounded-full text-[#EAEFFF]/70 text-sm">
          Coming soon
        </span>
        <p className="text-[#EAEFFF]/70 text-2xl md:text-4xl leading-relaxed max-w-xl">
          Once your app is live, the next job is getting it in front of people. Soon we will run that too: launch campaigns, App Store optimisation, social content and ads, measured in installs and revenue.
        </p>
        <div className="flex flex-wrap gap-3 mt-6">
          {["Launch campaigns", "App Store optimisation", "Social content", "Ads"].map((tag) => (
            <span key={tag} className="px-4 py-2 bg-[#EAEFFF]/5 border border-[#EAEFFF]/10 rounded-full text-[#EAEFFF]/50 text-base">
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
  },
]} />
</section>


        {/* Animated Divider - SERVICES */}
<MarqueeDivider word="SERVICES" className="py-12" />
<div className="text-center pb-8 -mt-4">
  <h2 className="text-[#EAEFFF]/50 text-3xl md:text-xxl font-medium">One team. The full stack. Zero handoffs.</h2>
</div>
{/* Services Section */}
<ServicesSection />



      </main>

      {/* Build With Us + footer fill one full screen, so nothing from Services peeks into it */}
      <div className="relative flex min-h-[100svh] flex-col">
        {/* Build With Us Section */}
        <section id="contact" className="relative flex flex-1 items-center justify-center px-6 py-24">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-9xl font-bold tracking-tighter mb-6 opacity-30">
                BUILD WITH US
              </h2>
              <h3 className="text-2xl md:text-4xl font-regular mb-8 opacity-90">
                Your idea is good. Let's make sure it gets built right.
              </h3>
              <p className="text-lg md:text-xl opacity-70 mb-12 max-w-2xl mx-auto">
                Most app ideas die in a Notion doc. Share yours, and get a clear scope, timeline, and quote in 24 hours. Free, no pressure.
              </p>
              <button
                onClick={openLetsBuild}
                className="relative overflow-hidden border-2 border-[#EAEFFF] text-[#EAEFFF] px-8 py-4 rounded-full font-bold transition-all duration-300 hover:scale-105 group text-lg hover:text-[#101010]"
              >
                <div className="absolute inset-0 bg-[#EAEFFF] transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out"></div>
                <span className="relative z-10">Let's Build!</span>
              </button>
            </motion.div>
          </div>
        </section>

      {/* Footer */}
      <footer className="py-10 px-6 md:px-8 relative overflow-visible">
        <div
          className="absolute bottom-0 left-0 right-0 pointer-events-none overflow-hidden"
          style={{ height: '1000px', zIndex: -2 }}
        >
          <Image
            src="/images/footer_img.webp"
            alt=""
            fill
            className="object-cover object-bottom"
            sizes="100vw"
            quality={80}
            aria-hidden="true"
          />
        </div>
        
        <div 
          className="absolute bottom-0 left-0 right-0 pointer-events-none"
          style={{
            height: '1000px',
            background: 'linear-gradient(to bottom, #101010 0%, transparent 100%)',
            zIndex: -1
          }}
        />
          
        {/* One row on desktop: legal at the far left, "Want to work at SCULPT?" at the far right */}
        <div className="relative z-10 flex flex-col-reverse items-center gap-10 md:flex-row md:items-end md:justify-between">
          <div className="text-center md:text-left">
            <Link href="/" className="block">
              <div className="text-xl font-bold tracking-tighter text-[#101010] md:text-[#EAEFFF]">
                {siteConfig.name}
              </div>
            </Link>
            <p className="mt-3 text-sm font-medium text-[#101010]/80 md:text-[#EAEFFF]/80">
              © {new Date().getFullYear()} {siteConfig.company.name} All rights reserved.
            </p>
            <nav className="mt-2 flex justify-center gap-5 text-sm font-medium text-[#101010]/80 md:justify-start md:text-[#EAEFFF]/80">
              <Link href="/privacy-policy" className="hover:underline underline-offset-4">Privacy Policy</Link>
              <Link href="/terms-and-conditions" className="hover:underline underline-offset-4">Terms &amp; Conditions</Link>
            </nav>
          </div>

          <div className="text-center md:text-right">
            <p
              className="text-3xl md:text-5xl mb-2"
              style={{
                color: '#EAEFFF',
                opacity: 0.7,
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontWeight: 'bold'
              }}
            >
              Want to work at SCULPT?
            </p>
            <button
              onClick={openConnectModal}
              className="text-2xl underline hover:opacity-100 transition-all duration-300 relative inline-block group"
              style={{ color: '#EAEFFF', opacity: 0.5 }}
            >
              <span className="inline-block group-hover:scale-110 group-active:scale-95 transition-transform duration-200">
                Let's Connect!
              </span>
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#EAEFFF] transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"></span>
            </button>
          </div>
        </div>
      </footer>
      </div>
    </>
  )
}

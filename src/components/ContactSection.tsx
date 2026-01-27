import React, { useState, memo } from "react";
import {
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  Phone,
  Mail,
  Clock,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  Timer,
  UserCheck,
} from "lucide-react";
import { useForm, SubmitHandler } from "react-hook-form";
import emailjs from "@emailjs/browser";
import { coursesOption } from "../data";

/* -------------------- Types -------------------- */
interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  course: string;
}

/* -------------------- Component -------------------- */
export default function ContactSection() {
  const reduceMotion = useReducedMotion();
  const [showForm, setShowForm] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({ mode: "onBlur" });

  const onSubmit: SubmitHandler<ContactFormData> = async (data) => {
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          user_name: data.name,
          user_email: data.email,
          user_phone: data.phone,
          course_name: data.course,
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );

      setIsSuccess(true);
      reset(); // keeps inputs visible but empty
    } catch (error) {
      console.error("EmailJS Error:", error);
    }
  };

  return (
    <LazyMotion features={domAnimation}>
      <section
        id="contact"
        className="select-none relative py-24 bg-gradient-to-br from-stone-50 via-stone-100 to-stone-200 overflow-hidden"
      >
        {!reduceMotion && (
          <>
            <m.div
              aria-hidden
              className="absolute -top-28 -left-28 w-[28rem] h-[28rem] bg-stone-300/40 rounded-full blur-[160px]"
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            />
            <m.div
              aria-hidden
              className="absolute -bottom-28 -right-28 w-[28rem] h-[28rem] bg-stone-200/30 rounded-full blur-[160px]"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            />
          </>
        )}

        <div className="relative z-10 max-w-7xl mx-auto px-6">
          {/* Header */}
          <header className="text-center mb-16">
            <span className="inline-block px-4 py-2 mb-4 rounded-full bg-stone-300/70 text-stone-700 font-semibold">
              Contact Us
            </span>

            <p className="text-lg md:text-xl text-stone-600 max-w-3xl mb-4 mx-auto">
              Get expert guidance and choose the right course for your future.
            </p>

            <h2 className="text-4xl md:text-5xl xl:text-6xl font-extrabold text-stone-900 mb-1">
              Start Your{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-700 to-stone-700">
                Learning Journey
              </span>
            </h2>

          </header>

          {/* Centered Card */}
          <div className="flex justify-center">
            <div className="w-full max-w-2xl xl:max-w-3xl bg-white rounded-3xl shadow-xl border border-stone-200 p-10 md:p-14">
              {!showForm && (
                <div className="text-center space-y-6">
                  <h3 className="text-2xl md:text-3xl font-bold text-stone-900">
                    Apply for Admission
                  </h3>
                  <p className="text-stone-600 text-lg">
                    Fill out a simple form and our counselor will contact you.
                  </p>

                  <button
                    onClick={() => setShowForm(true)}
                    className="cursor-pointer h-auto w-auto inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-stone-800 text-white font-semibold hover:bg-stone-900 transition"
                  >
                    Application Form
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              )}

              {/* FORM */}
              {showForm && (
                <>
                  {/* Trust Info */}
                  <div className="md:mb-10 mb-5 rounded-2xl bg-stone-50 border border-stone-200 p-6">
                    <h4 className="md:text-xl text-md font-semibold text-stone-900 mb-4 text-center">
                      You’re just one step away 🚀
                    </h4>

                    <div className="justify-start grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-8 text-sm text-stone-700">
                      <TrustItem icon={<ShieldCheck />} text="No payment required" />
                      <TrustItem icon={<Timer />} text="Takes less than a minute" />
                      <TrustItem icon={<UserCheck />} text="Expert counselor call" />
                    </div>
                  </div>

                  <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-3 md:space-y-6"
                  >
                    <Input
                      placeholder="Full Name"
                      error={errors.name?.message}
                      {...register("name", {
                        required: "Name is required !",
                        minLength: { value: 3, message: "Name must be at least 3 characters" },
                        maxLength: { value: 15, message: "Name must be at most 15 characters" },
                      })}
                    />

                    <Input
                      type="email"
                      placeholder="Email Address"
                      error={errors.email?.message}
                      {...register("email", {
                        required: "Email is required !",
                        pattern: {
                          value: /^\S+@\S+$/,
                          message: "Invalid email",
                        },
                      })}
                    />

                    <Input
                      placeholder="Phone Number"
                      error={errors.phone?.message}
                      {...register("phone", {
                        required: "Phone number is required !",
                        maxLength: { value: 10, message: "Phone number must be at most 10 digits" },
                        validate: (value) =>
                          /^\+?\d{10,13}$/.test(value) || "Enter a valid phone number",
                      })}
                    />

                    <select
                      {...register("course", { required: "Please select a course" })}
                      className="w-full px-4 py-4 rounded-xl border border-stone-300 focus:ring-2 focus:ring-stone-400 outline-none"
                    >
                      <option value="">Select Course</option>
                      {coursesOption.map((course) => (
                        <option key={course} value={course}>
                          {course}
                        </option>
                      ))}
                    </select>

                    {errors.course && (
                      <p className="text-sm text-red-500">
                        {errors.course.message}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="cursor-pointer w-full py-4 rounded-xl bg-stone-800 text-white font-semibold hover:bg-stone-900 transition flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Submitting…
                        </>
                      ) : (
                        <>
                          Submit Application
                          <ArrowRight className="w-5 h-5" />
                        </>
                      )}
                    </button>
                  </form>

                  {/* SUCCESS MESSAGE */}
                  <div className="mt-8 min-h-[88px]">
                    {isSuccess && (
                      <div className="mt-8 flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 mt-0.5" />
                        <div>
                          <p className="font-semibold text-emerald-800">
                            Application submitted successfully
                          </p>
                          <p className="text-sm text-emerald-700">
                            Our team will contact you shortly.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Contact Info */}
              <div className="mt-2 md:mt-12 pt-8 border-t border-stone-200 space-y-3 md:space-y-0 grid grid-cols-1 md:grid-cols-2 text-md text-stone-700">
                <ContactItem icon={<Mail />} text="newtechedu01@gmail.com" />
                <ContactItem icon={<Phone />} text="+91 9973146615 , +91 8544468241" />

              </div>
            </div>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}

/* -------------------- Helpers -------------------- */
const TrustItem = memo(
  ({ icon, text }: { icon: React.ReactNode; text: string }) => (
    <div className="flex justify-self-start gap-3 md:items-center">
      <span className="text-stone-700">{icon}</span>
      <span>{text}</span>
    </div>
  )
);

const ContactItem = memo(
  ({ icon, text }: { icon: React.ReactNode; text: string }) => (
    <div className="flex items-center gap-2 justify-start sm:justify-start">
      <span className="text-stone-700">{icon}</span>
      <span>{text}</span>
    </div>
  )
);

const Input = memo(
  ({
    error,
    ...props
  }: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) => (
    <div>
      <input
        {...props}
        className="w-full px-4 py-4 rounded-xl border border-stone-300 focus:ring-2 focus:ring-stone-400 outline-none"
      />
      {error && <p className="text-sm text-red-500 mt-0.5">{error}</p>}
    </div>
  )
);
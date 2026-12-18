import Image from "next/image"
import { PredictLogo } from "@workspace/ui/predict/logo"
import { RegistrationForm } from "./registration-form"
import Link from "next/link"

export const metadata = { title: "Register" }

export default function RegisterPage() {
  return (
    <section className="grid min-h-dvh grid-cols-1 bg-white text-[#061631] scheme-light md:grid-cols-2">
      <div className="relative col-start-1 row-start-1">

        <Image
          src="/register/register.jpg"
          alt=""
          fill
          preload
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="relative col-start-1 row-start-1 flex items-center justify-center px-4 py-6 sm:px-6 md:col-start-2">
        <Link href={"/"}>
          <PredictLogo role="img" aria-label="PREDICT" className="mb-6 absolute top-14 h-5 w-32" />
        </Link>
        <div className="w-full max-w-[480px] rounded-lg border border-slate-200 bg-white p-6 shadow-xl lg:p-9">

          <h1 className="font-display-predict mb-7 text-5xl">Register</h1>
          <RegistrationForm />
        </div>
      </div>
    </section>
  )
}

import Image from "next/image"
import Link from "next/link"
import { PredictLogo } from "@workspace/ui/predict/logo"
import { RegistrationForm } from "./registration-form"

export const metadata = { title: "Register" }

export default function RegisterPage() {
  return (
    <section className="relative isolate grid min-h-dvh grid-cols-1 grid-rows-[auto_1fr_auto] bg-white text-[#061631] scheme-light lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
      <div className="relative -z-10 col-start-1 row-start-3 bg-[#061631] lg:col-start-2 lg:row-[1/3]">
        <Image
          src="/register/register.jpg"
          alt=""
          fill
          preload
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>

      <header className="col-span-full row-start-1 flex items-center justify-between px-4 pt-6 sm:px-10 lg:px-[5vw] lg:pt-8">
        <Link href="/">
          <PredictLogo role="img" aria-label="PREDICT" className="w-32 sm:w-48" />
        </Link>
        <Image
          src="/register/whx.png"
          alt="WHX World Health Expo"
          width={421}
          height={109}
          className="h-auto w-24 max-lg:brightness-0 sm:w-36"
        />
      </header>

      <div className="col-start-1 row-start-2 self-center px-4 py-20 sm:px-10 lg:px-[5vw]">
        <div className="@container mx-auto w-full max-w-[680px] text-center uppercase lg:mx-0 lg:text-left">
          <p className="text-[5.5cqw] font-medium tracking-[0.26em]">Save the date</p>
          <p className="mt-[3cqw] whitespace-nowrap text-[11cqw] leading-tight font-bold tracking-tight">
            25–28 Jan 2027
          </p>
          <p className="mt-[3cqw] border-t-2 border-sky-400/70 pt-10 text-[5.5cqw] font-bold tracking-[0.24em]">
            Dubai, UAE
          </p>
          <p className="mt-[5cqw] inline-flex items-center rounded-[2.5cqw] bg-[#3c2776] text-white px-[5cqw] py-[2.5cqw] text-[5.4cqw] leading-tight font-semibold tracking-wide">
            Hall 1
            <span className="ml-[2.5cqw] border-l-[0.5cqw] pl-[2.5cqw]">Booth H1.E100</span>
          </p>
        </div>
      </div>

      <div className="col-start-1 row-start-3 flex items-center justify-center px-4 py-10 sm:px-10 lg:col-start-2 lg:row-start-2">
        <div className="w-full max-w-[480px] rounded-2xl border border-white/20 bg-black/40 p-5 text-white scheme-dark shadow-2xl shadow-slate-950/25 backdrop-blur-lg backdrop-saturate-150 sm:p-8">
          <h1 className="font-display-predict mb-7 text-5xl">Register</h1>
          <RegistrationForm />
        </div>
      </div>
    </section>
  )
}

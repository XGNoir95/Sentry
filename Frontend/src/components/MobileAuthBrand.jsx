import React from "react";

const MobileAuthBrand = () => {
  return (
    <div className="md:hidden border-b border-[#4DB990]/15 bg-[#05100E] px-5 py-4 text-white mb-2">
      <div className="mx-auto flex max-w-md items-center gap-3">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden mr-1">
          <img
            src="/sent_logo.png"
            alt="Sentry logo"
            className="h-full w-full object-contain"
          />
        </div>

        <div>
          <h2 className="mt-1.5 text-2xl font-extrabold leading-none text-white">
            SENTRY
          </h2>
          <p className="mt-2 text-[1rem] text-green-100/80">
            Academic Attendance Verification
          </p>
        </div>
      </div>
    </div>
  );
};

export default MobileAuthBrand;
import NewVerificationForm from "@/components/auth/new-verification";
import MaxWidthWrapper from "@/components/shared/max-widthwrapper";

export default function VerificationPage() {
    return (
      <div>
          <MaxWidthWrapper className='grid mx-auto gap-5 mt-20   items-center justify-center'>
              <NewVerificationForm/>
          </MaxWidthWrapper>
      </div>
    )
  }
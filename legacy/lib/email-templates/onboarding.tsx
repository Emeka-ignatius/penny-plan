import React from "react";
import {
    Text,
    Tailwind,
    Body,
    Container,
    Section,
    Button
} from "@react-email/components"
interface OnBoardingTemplateProps {
  name?: string;
}

const OnBoardingTemplate = ({ name = "" }: OnBoardingTemplateProps) => {
  return (
    <Tailwind>
        <Body>
            <Container>
     <Section>
        <Text>Dear {name},</Text>
      <Text>{`It's nice having you onboard`}, <strong>{name}</strong>! 🎉</Text>
      <Text>{`Let's get started!`}</Text>
      </Section>
      <Section>
      <Button
                  href="https://www.pennyplan.com.ng/goals" 
                  className=" cursor-pointer rounded-xl text-white text-[13px] bg-[#C2410C]"
                  style={{ padding: "10px 20px", margin: "0 auto" }}
                >
                  Create your first goal!
        </Button>
      </Section>
      </Container>
      </Body>
    </Tailwind>
  );
};

export default OnBoardingTemplate;

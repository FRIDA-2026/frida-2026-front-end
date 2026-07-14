import RequirementCircle from '@/components/pages/register/RequirementCircle';

interface PassReqCheckersProps {
  characterReq: boolean;
  numberReq: boolean;
  upperCaseReq: boolean;
  lowerCaseReq: boolean;
  specialCharReq: boolean;
}

export default function PassReqCheckers({
  characterReq,
  numberReq,
  upperCaseReq,
  lowerCaseReq,
  specialCharReq,
}: PassReqCheckersProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-muted-foreground">Password must contain at least:</p>

      <div className="grid grid-cols-2 grid-rows-3 gap-1 [&>*:nth-child(even)]:ml-3">
        <RequirementCircle label="8 characters" check={characterReq} />
        <RequirementCircle label="One number" check={numberReq} />
        <RequirementCircle label="One upper case letter" check={upperCaseReq} />
        <RequirementCircle label="One lower case letter" check={lowerCaseReq} />
        <RequirementCircle
          label="One special character (@, !, #, $, %, ^, &, *)"
          check={specialCharReq}
        />
      </div>
    </div>
  );
}

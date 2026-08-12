import { ColumnSchema } from '@/models/api/contracts';

const categoricalColumns = new Set(['Gender', 'Unit1', 'Unit2', 'SepsisLabel']);

export const MOCKED_COLUMNS: ColumnSchema[] =
  'Id,Hour,HR,O2Sat,Temp,SBP,MAP,DBP,Resp,EtCO2,BaseExcess,HCO3,FiO2,pH,PaCO2,SaO2,AST,BUN,Alkalinephos,Calcium,Chloride,Creatinine,Bilirubin_direct,Glucose,Lactate,Magnesium,Phosphate,Potassium,Bilirubin_total,TroponinI,Hct,Hgb,PTT,WBC,Fibrinogen,Platelets,Age,Gender,Unit1,Unit2,HospAdmTime,ICULOS,SepsisLabel,Patient_ID'
    .split(',')
    .map((name) => {
      const categorical = categoricalColumns.has(name);

      return {
        name,
        dtype: categorical ? 'categorical' : 'numeric',
        null_count: 0,
        unique_count: categorical ? 2 : 100,
        min_value: categorical ? null : 0,
        max_value: categorical ? null : 100,
      };
    });

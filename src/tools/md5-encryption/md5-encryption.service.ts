import CryptoJS from 'crypto-js';

export interface Md5Results {
  hex32Upper: string
  hex32Lower: string
  hex16Upper: string
  hex16Lower: string
}

/** 16 位 MD5 取 32 位结果的第 9 ~ 24 个字符（中间 16 位） */
const SHORT_MD5_START = 8;
const SHORT_MD5_LENGTH = 16;

export const emptyMd5Results: Md5Results = {
  hex32Upper: '',
  hex32Lower: '',
  hex16Upper: '',
  hex16Lower: '',
};

export function md5(text: string): Md5Results {
  const hex32Lower = CryptoJS.MD5(text).toString(CryptoJS.enc.Hex);
  const hex32Upper = hex32Lower.toUpperCase();
  const hex16Lower = hex32Lower.substring(SHORT_MD5_START, SHORT_MD5_START + SHORT_MD5_LENGTH);
  const hex16Upper = hex16Lower.toUpperCase();

  return { hex32Upper, hex32Lower, hex16Upper, hex16Lower };
}

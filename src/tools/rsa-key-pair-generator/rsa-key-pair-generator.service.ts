import { pki } from 'node-forge';
import workerScript from 'node-forge/dist/prime.worker.min?url';

export interface RsaKeyPairOptions {
  bits?: number
}

export interface RsaKeyPairPem {
  publicKeyPem: string
  privateKeyPem: string
}

/** 用 prime worker 异步生成 RSA 密钥对，回调式 API 包成 Promise */
export function generateKeyPair({ bits = 2048 }: RsaKeyPairOptions = {}): Promise<RsaKeyPairPem> {
  return new Promise<RsaKeyPairPem>((resolve, reject) => {
    pki.rsa.generateKeyPair({ bits, workerScript }, (err, keyPair) => {
      if (err) {
        reject(err);
        return;
      }

      resolve({
        publicKeyPem: pki.publicKeyToPem(keyPair.publicKey),
        privateKeyPem: pki.privateKeyToPem(keyPair.privateKey),
      });
    });
  });
}

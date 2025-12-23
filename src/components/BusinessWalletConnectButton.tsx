import React, { useEffect, useRef, useState } from "react";
import WalletConnectButton from 'wallet-connect-button-react';

  if (attributes) {
    return (
      <div>
        <h3>Received attributes:</h3>
        <pre>{JSON.stringify(attributes, null, 2)}</pre>
      </div>
    );
  }
  return (
    <div className={className}>
          <WalletConnectButton
            clientId="nlw_6c168b1faee461183898df51f99c5478"
            apiKey="a20f48c8f003502fc1f8db5751255178683041744670d6a6b059c0a6881745fa"
            business
            label="Share data with your business wallet"
            lang="en"
            onSuccess={(attrs) => {
              setAttributes(attrs);
            }}
          />
    </div>
  );



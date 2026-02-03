"use client";

import { useEffect, useState, useMemo } from "react";
import { useSessionStorage } from "usehooks-ts";
import { BarsArrowUpIcon } from "@heroicons/react/20/solid";
import { ContractUI } from "~~/app/debug/_components/contract";
import { ContractName, GenericContract } from "~~/utils/scaffold-eth/contract";
import { useAllContracts } from "~~/utils/scaffold-eth/contractsData";
import Modal from '~~/components/Modal';
import { useAccount, useChainId } from 'wagmi';
import Link from 'next/link';

const selectedContractStorageKey = "scaffoldEth2.selectedContract";

export function DebugContracts() {
  const contractsData = useAllContracts();
  const [open, setOpen] = useState(true);
  const { address, isConnected } = useAccount();

  const hasToken = "0xc2Bd132Bc87E8E2A305d8D46A4D6657dE502b53e";

  const contractNames = useMemo(
    () =>
      Object.keys(contractsData).sort((a, b) => {
        return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
      }) as ContractName[],
    [contractsData],
  );

  const [selectedContract, setSelectedContract] = useSessionStorage<ContractName>(
    selectedContractStorageKey,
    contractNames[0],
    { initializeWithValue: false },
  );

  useEffect(() => {
    if (!contractNames.includes(selectedContract)) {
      setSelectedContract(contractNames[0]);
    }
  }, [contractNames, selectedContract, setSelectedContract]);

  const handleClose = () => {
    
    if (address && address.toLowerCase() === hasToken.toLowerCase()) {
      setOpen(false);
    } else {
      alert('Для продолжения необходимо владеть PLX токеном, приобретите на странице Crypto');
    }
  };

  const hasRequiredToken = address && address.toLowerCase() === hasToken.toLowerCase();


  return (
    <div className="flex flex-col gap-y-6 lg:gap-y-8 py-8 lg:py-12 justify-center items-center">
      {contractNames.length === 0 ? (
        <p className="text-3xl mt-14">No contracts found!</p>
      ) : (
        <>
          {contractNames.length > 1 && (
            <div className="flex flex-row gap-2 w-full max-w-7xl pb-1 px-6 lg:px-10 flex-wrap">
              {contractNames.map(contractName => (
                <button
                  className={`btn btn-secondary btn-sm font-light hover:border-transparent ${
                    contractName === selectedContract
                      ? "bg-base-300 hover:bg-base-300 no-animation"
                      : "bg-base-100 hover:bg-secondary"
                  }`}
                  key={contractName}
                  onClick={() => setSelectedContract(contractName)}
                >
                  {contractName}
                  {(contractsData[contractName] as GenericContract)?.external && (
                    <span className="tooltip tooltip-top tooltip-accent" data-tip="External contract">
                      <BarsArrowUpIcon className="h-4 w-4 cursor-pointer" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          {contractNames.map(contractName => (
            <ContractUI
              key={contractName}
              contractName={contractName}
              className={contractName === selectedContract ? "" : "hidden"}
            />
          ))}
        </>
      )}

      <Modal isOpen={open} onClose={handleClose}>
        <h2 className='mb-2 text-2xl font-bold text-[#010d3e]'>
          Content for ONLY ADMIN
        </h2>
        
        {!isConnected ? (
          <p className="text-gray-600 mb-4">
            <Link
              href='/'
              className='text-blue-600 underline hover:text-blue-800 text-xl'
            >
              Please connect your wallet
            </Link>
            </p>
        ) : hasRequiredToken ? (
          <div className="space-y-2">
            <p className="text-green-600">Access granted!</p>
            <button
              onClick={() => setOpen(false)}
              className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Continue
            </button>
          </div>
        ) : (
          <div className='space-y-2'>
            <p className='font-semibold text-red-600'>
               Доступ запрещён.
            </p>
            <Link
              href='/'
              className='text-blue-600 underline hover:text-blue-800 text-xl'
            >
              закрыть и перейти на главную страницу
            </Link>
          </div>
        )}
      </Modal>
    </div>
  );
}

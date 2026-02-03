import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";

const OWNER_ADDRESS = "0xc2Bd132Bc87E8E2A305d8D46A4D6657dE502b53e";
const FACTORY_ADDRESS = "0x8350A9e1Ae83d136960032Cc6A0BF55F8D5f245B";
const SALT = BigInt("102410842399310975602832854542777874065615459958817101682648287325927442456398");

const deployViaFactory: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { ethers, deployments } = hre;
  const [deployer] = await ethers.getSigners();

  console.log("👤 Deployer:", deployer.address);

  const factory = await ethers.getContractAt("FactoryAssembly", FACTORY_ADDRESS);
  const bytecode = await factory.getBytecode(OWNER_ADDRESS);

  const predictedAddress = await factory.getAddress(bytecode, SALT);
  console.log("🔮 Predicted address:", predictedAddress);

  console.log("🚀 Deploying...");
  const tx = await factory.deploy(bytecode, SALT);
  const receipt = await tx.wait();

  if (!receipt?.status) {
    throw new Error("❌ Transaction failed or receipt is null");
  }

  const factoryInterface = factory.interface;
  let deployedAddress: string | null = null;

  for (const log of receipt.logs) {
    try {
      const parsedLog = factoryInterface.parseLog(log);
      if (parsedLog?.name === "Deployed") {
        deployedAddress = parsedLog.args.addr;
        break;
      }
    } catch {
      // ignore non-matching logs
    }
  }

  if (!deployedAddress) {
    throw new Error("❌ Deployed event not found");
  }

  console.log("📦 Deployed address:", deployedAddress);

  if (deployedAddress.toLowerCase() !== predictedAddress.toLowerCase()) {
    console.error("⚠️ Адреса не совпадают!");
  } else {
    console.log("✅ Успех! Адреса совпали.");
  }

  // 💾 Регистрируем вручную для сохранения WordGame.json
  await deployments.save("WordGame", {
    address: deployedAddress,
    abi: (await deployments.getArtifact("WordGame")).abi,
  });
};

export default deployViaFactory;
deployViaFactory.tags = ["deployViaFactory"];

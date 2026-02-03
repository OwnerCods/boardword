// deploy/01_deploy_factory.ts
import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

const deployFactory: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy, log } = hre.deployments;

  const deployment = await deploy("FactoryAssembly", {
    from: deployer,
    args: [],
    log: true,
    autoMine: true,
  });

  const factory = await hre.ethers.getContract<Contract>("FactoryAssembly", deployer);

  log("✅ Factory deployed at:", factory.address);
  log("🔹 Скопируйте этот адрес и используйте его для расчёта salt.");
};

export default deployFactory;
deployFactory.tags = ["factory"];

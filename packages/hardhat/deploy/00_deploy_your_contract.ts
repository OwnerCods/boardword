import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

const deployWordGame: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  // Деплоим контракт без аргументов (конструктор не принимает параметров)
  await deploy("WordGame", {
    from: deployer,
    args: [], // Убрали deployer, так как конструктор пустой
    log: true,
    autoMine: true,
  });

  // Получаем экземпляр контракта
  const wordGame = await hre.ethers.getContract<Contract>("WordGame", deployer);
  
  // Проверяем, что контракт успешно развернут
  console.log("WordGame deployed to:", wordGame.address);
  console.log("Contract owner:", await wordGame.owner());
};

export default deployWordGame;

deployWordGame.tags = ["WordGame"];
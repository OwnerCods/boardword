// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";



contract WordGame {

     
    uint256 public tokenFee = 0.01 * 10 ** 18; // Комиссия за вызов storeWord (например, 0.01 Token)
    address public feeRecipient;
    address public paymentToken;
        
    struct Message {
        string text;
        address sender;
    }
    
    Message[] public messages;
    uint256 public maxWords = 50;
    uint256 private currentIndex;
    address public owner;

     uint256 private constant _NOT_ENTERED = 1;
     uint256 private constant _ENTERED = 2;
     uint256 private _status = _NOT_ENTERED;

    event WordAdded(string indexed word, address indexed sender, uint256 index);
    event WordDeleted(uint256 indexed index, string word, address sender);
    error IndexOutOfBounds();

   constructor(address _owner) {
        owner = _owner;
        feeRecipient = _owner;
        paymentToken = address(0); // теперь явно требует задания токена
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier nonReentrant() {
        require(_status != _ENTERED, "ReentrancyGuard: reentrant call");
        _status = _ENTERED;
        _;
        _status = _NOT_ENTERED;
    }

    function setPaymentToken(address _token) public onlyOwner {
        paymentToken = _token;
    }
   
    function setTokenFee(uint256 newFee) public onlyOwner {
        tokenFee = newFee;
    }

     

    // Добавление слова с кольцевым буфером (O(1) gas)
    function addWord(string memory newWord) public nonReentrant {
    // Проверка оплаты токенами
    require(paymentToken != address(0), "Payment token not set");
    
    IERC20 token = IERC20(paymentToken);
    require(token.balanceOf(msg.sender) >= tokenFee, "Insufficient token balance");
    require(token.allowance(msg.sender, address(this)) >= tokenFee, "Insufficient allowance");
    
    // Перевод токенов комиссии
    bool success = token.transferFrom(msg.sender, feeRecipient, tokenFee);
    require(success, "Token transfer failed");

    // Добавление слова
        if (messages.length < maxWords) {
            messages.push(Message(newWord, msg.sender));
            emit WordAdded(newWord, msg.sender, messages.length - 1);
             } else {
            messages[currentIndex] = Message(newWord, msg.sender);
            emit WordAdded(newWord, msg.sender, currentIndex);
            currentIndex = (currentIndex + 1) % maxWords;
        }
    }

    // Удаление слова за O(1) (без сохранения порядка)
    function deleteWord(uint index) public onlyOwner {
        if (index >= messages.length) revert IndexOutOfBounds();
        Message memory deleted = messages[index];
        messages[index] = messages[messages.length - 1];
        messages.pop();
        emit WordDeleted(index, deleted.text, deleted.sender);
    }
    

    function setMaxWords(uint256 newMaxWords) public onlyOwner {
        maxWords = newMaxWords;
    }

    // Только одна функция для чтения
    function getAllMessages() public view returns (Message[] memory) {
        return messages;
    }

    function deleteWordsArr(uint[] memory indices) public onlyOwner {
   

            for (uint i = 0; i < indices.length; i++) {
                for (uint j = i + 1; j < indices.length; j++) {
                    if (indices[i] < indices[j]) {
                        uint temp = indices[i];
                        indices[i] = indices[j];
                        indices[j] = temp;
                    }
                }
            }

        // Удаление с конца, безопасное при изменении messages.length
                    for (uint i = 0; i < indices.length; i++) {
                uint index = indices[i];
                if (index >= messages.length) revert IndexOutOfBounds();

                Message memory deleted = messages[index];

                if (index != messages.length - 1) {
                    messages[index] = messages[messages.length - 1];
                }
                messages.pop();
                emit WordDeleted(index, deleted.text, deleted.sender);
            }
    }

    function getWordCount() public view returns (uint) {
        return messages.length;
    }
}
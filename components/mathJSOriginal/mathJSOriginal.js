MATHJS = {
    calculate: function (fieldUniqueName, index) {
        $.each(currentParameterItemList, function (i, val) {
            if (val.formula.indexOf(fieldUniqueName) >= 0) {
                if(val.numberOfReadings && val.numberOfReadings > 1) {
                    recalculateFormulaMultiple(val.formula, val.uniqueName, val.testResult, index);
                } else {
                    recalculateFormula(val.formula, val.uniqueName, val.testResult);
                }
                $.each(currentParameterItemList, function (j, val2) {
                    if (val2.formula.indexOf(val.uniqueName) >= 0) { //&& ((val.numberOfReadings && val.numberOfReadings === 1) || !val.numberOfReadings)) {
                        recalculateFormula(val2.formula, val2.uniqueName, val2.testResult);
                    }
                });
            }
        });
    },
    calculateParameter: function (parameterId, index, sampleId) {
        $.each(currentRequestLineItems, function (i, val) {
            if (val.formula.indexOf(parameterId) >= 0) {
                MATHJS.recalculateParameterFormula(val.formula, parameterId, val.parameterNumber, index, sampleId);
                $.each(currentRequestLineItems, function (j, val2) {
                    if (val2.formula.indexOf(val.parameterNumber) >= 0) {
                        MATHJS.recalculateParameterFormula(val2.formula, val.parameterNumber, val2.parameterNumber, index, sampleId);
                    }
                });
            }
        });
    },
    populateTestResult: function (currentRequestItemId, inputCalcVal, numberOfDecimals) {
        try {
            console.info('-->currentRequestItemId: ', currentRequestItemId);
            if (!isNaN(inputCalcVal) && inputCalcVal !== '' && inputCalcVal !== null) {
                console.info('-->final val (number): ', parseFloat(inputCalcVal).toFixed(numberOfDecimals));
                $('#requestLnItem_' + currentRequestItemId + '_TestResult').val(parseFloat(inputCalcVal).toFixed(numberOfDecimals));
            } else {
                console.info('-->final val (string): ', inputCalcVal);
                $('#requestLnItem_' + currentRequestItemId + '_TestResult').val(inputCalcVal);
            }
        } catch (e) { console.info(e); }
    },
    recalculateFormula: function (formula, formulaInputField, isTestResult, numberOfDecimals) {
        let formulaItems = [], regEx = /{([^}]+)}/g, text = '';
        let averageString = []; 
        let averageCount = 0;
        while ((text = regEx.exec(formula))) {
            formulaItems.push(text[1]);
        }
    
        $.each(formulaItems, function (i, val) {
            let inputElement = $('.rawDataInput[name="' + val + '"]');
            if (inputElement.length === 0) {
                inputElement = $('td[name="' + val + '"]').find('.sampleTestResult');
            }
            if (inputElement && inputElement.length > 1) {
                let inputVal = '';
                $.each(inputElement, function (x, ele) {
                    if (ele.value && !isNaN(ele.value)) { 
                        if (inputVal.length > 0) {
                            inputVal += ', ';
                        }
                        inputVal += ele.value.trim();
                        averageString.push(ele.value.trim()); 
                        console.log("averageString", averageString);
                        averageCount++;
                    }
                });
                if (inputVal) {
                    formula = formula.replaceAll('{' + val + '}', inputVal);
                }
            } else {
                let inputVal = $(inputElement).val();
                if (!inputVal) {
                    inputVal = $('.rawDataInputCalc[name="' + val + '"]').val();
                }
    
                if (inputVal && !isNaN(inputVal)) {
                    inputVal = inputVal.replaceAll(";", "").trim();
                    formula = formula.replaceAll('{' + val + '}', inputVal);
                    averageString.push(inputVal); 
                    averageCount++;
                }
            }
        });
        console.info('--> Evaluated Formula: ', formula);
    
        try {
            let inputCalcVal = 0.00;
            if (formula.includes('AVG(') && averageString.length) {
                inputCalcVal = math.mean(averageString);
            } else if (formula.includes('MIN(') && averageString.length) {
                inputCalcVal = math.min(averageString);
            } else if (formula.includes('MAX(') && averageString.length) {
                inputCalcVal = math.max(averageString);
            } else if (formula.includes('SUM(') && averageString.length) {
                inputCalcVal = math.sum(averageString);
            } else {
                inputCalcVal = math.evaluate(formula);
            }
    
            console.info('--> Calculated Value: ', inputCalcVal);
    
            if (!isNaN(inputCalcVal)) {
                let decimalValue = numberOfDecimals ? Number(numberOfDecimals) : 2;
                $('.rawDataInputCalc[name="' + formulaInputField + '"]').val(inputCalcVal.toFixed(decimalValue));
    
                if (isTestResult) {
                    $('#requestLnItem_' + currentRequestItemId + '_TestResult').val(inputCalcVal.toFixed(decimalValue));
                }
            }
        } catch (e) {}
    },  
    recalculateFormulaMultiple: function (formula, formulaInputField, isTestResult, numberOfDecimals, index) {
        let formulaItems = [], regEx = /{([^}]+)}/g, text = '';
        let averageString = [];
        let averageCount = 0;
        while(text = regEx.exec(formula)) {
            formulaItems.push(text[1]);
        }
        $.each(formulaItems, function (i, val) {
            console.log("val",val);
            let inputArray = $('.rawDataInputEntry[name="' + val + '"]');
            let inputElement;
            if(inputArray.length > 1){
                inputElement = inputArray[index];
            }else{
                inputElement = inputArray[0];
            }
            console.log("inputArray",inputArray)
            console.log("inputElement",inputElement)
            console.log("index",index)
            if(inputElement && inputElement.length > 1) {
                let inputVal = '';
                $.each(inputElement, function (x, ele) {
                    if(ele.value) {
                        if (inputVal.length > 0) {
                            inputVal += ', ';
                        }
                        inputVal += ele.value.trim();
                        averageString.push(ele.value.trim());
                        averageCount++;
                    }
                    console.log("averageString",averageString)
                });
                if (inputVal) {
                    formula = formula.replaceAll('{' + val + '}', inputVal);
                }
            } else {
                let inputVal = $(inputElement).val();
                console.log("inputVal",inputVal)
                if (!inputVal) {
                    inputVal = $($('.rawDataInputCalc[name="' + val + '"]')[index]).val();
                }
                if (inputVal) {
                    formula = formula.replaceAll('{' + val + '}', inputVal.trim());
                    averageString.push(inputVal.trim());
                    averageCount++;
                }
            }
        });
        try {
            let inputCalcVal = 0.00;
            if(formula.indexOf('AVG(') >= 0 && averageString) {
                inputCalcVal = math.mean(averageString);
            } else if(formula.indexOf('MIN(') >= 0 && averageString) {
                inputCalcVal = math.min(averageString);
            } else if(formula.indexOf('MAX(') >= 0 && averageString) {
                inputCalcVal = math.max(averageString);
            } else if(formula.indexOf('SUM(') >= 0 && averageString) {
                inputCalcVal = math.sum(averageString);
            } else {
                inputCalcVal = math.evaluate(formula);
            }
            console.log("inputCalcVal",inputCalcVal)
            console.log("index",index)
            if (inputCalcVal) {
                let decimalValue = 2;
                if(numberOfDecimals) { decimalValue = Number(numberOfDecimals); }
                $($('.rawDataInputCalc[name="' + formulaInputField + '"]')[index]).val(inputCalcVal.toFixed(decimalValue));
            }
        } catch (e) { console.info(e); }
    },
    recalculateParameterFormula: function(formula, formulaInputField, formulaTargetfield, index, sampleId) {
        let formulaItems = [], regEx = /{([^}]+)}/g, text = '';
        let averageString = [], inputFormulaArray = [];
        let averageCount = 0;
        while(text = regEx.exec(formula)) {
            formulaItems.push(text[1]);
        }
        $.each(formulaItems, function (i, val) {
            console.debug('-->val: ', val);
            let inputElementVal = '', inputElementArray = [];
            let inputElement = '';
            if(sampleId) {
                inputElement = $('td[name="' + val + '"][aria-details="' + sampleId + '"]').find('input');
                console.debug('-->inputElement: ', inputElement);
            } else {
                inputElement = $('td[name="' + val + '"]').find('input');
            }
            if (inputElement && inputElement.length > 1) {
                if(formula.indexOf('AVG(') >= 0 || formula.indexOf('MIN(') >= 0 || formula.indexOf('MAX(') >= 0 || formula.indexOf('SUM(') >= 0 || formula.indexOf('CUM(') >= 0) {
                    inputElementVal = '';
                    $.each(inputElement, function (x, ele) {
                        if (ele.value) {
                            if (inputElementVal.length > 0) {
                                inputElementVal += ',';
                            }
                            inputElementVal += Number(ele.value);
                            averageString.push(ele.value);
                            averageCount++;
                        }
                    });
                } else if(!index && inputElement && inputElement.length > 1) {
                    $.each(inputElement, function (x, ele) {
                        let currentInputVal = '';
                        if(sampleId) {
                            currentInputVal = $('td[name="' + val + '"][aria-details="' + sampleId + '"]').find('input[aria-description="' + x + '"]').val();
                            //console.debug('-->currentInputVal: ', currentInputVal);
                        } else {
                            currentInputVal = $('td[name="' + val + '"]').find('input[aria-description="' + x + '"]').val();
                        }
                        inputElementArray.push(currentInputVal);
                        //MATHJS.recalculateParameterFormula(val, formulaInputField, formulaTargetfield, x, sampleId);
                    });
                    console.info(inputElementArray);
                } else {
                    if(sampleId) {
                        inputElementVal = $('td[name="' + val + '"][aria-details="' + sampleId + '"]').find('input[aria-description="' + index + '"]').val();
                        //inputElementVal = inputElement[index].val();
                        console.debug('-->inputElementVal: ', inputElementVal);
                    } else {
                        inputElementVal = $('td[name="' + val + '"]').find('input[aria-description="' + index + '"]').val();
                    }
                }
            } else {
                inputElementVal = inputElement.val();
                console.debug('-->inputElementVal: ', inputElementVal);
                averageString.push(inputElementVal);
                averageCount++;
            }
            if (inputElementVal) {
                formula = formula.replaceAll('{' + val + '}', inputElementVal);
                if(inputFormulaArray) {
                    let newArray = [];
                    $.each(inputFormulaArray, function (z, ele3) {
                        ele3 = ele3.replaceAll('{' + val + '}', inputElementVal);
                        newArray.push(ele3);
                    });
                    inputFormulaArray = newArray;
                }
            }
            if(inputElementArray) {
                $.each(inputElementArray, function (y, ele2) {
                    let f = formula.replaceAll('{' + val + '}', ele2);
                    inputFormulaArray.push(f);
                });
            }
        });
        this.evalOneToManyParameterFormula(formula, inputFormulaArray, averageString, formulaTargetfield, sampleId, index);
    },
    calculateFormulaOnLoad: function (inputFormula, numberOfDecimals) {
        let formulaItems = [], regEx = /{([^}]+)}/g, text = '';
        let averageString = [];
        let averageCount = 0;
        if(!numberOfDecimals) {
            numberOfDecimals = 2;
        }
        while(text = regEx.exec(inputFormula)) {
            formulaItems.push(text[1]);
        }
        console.log("formulaItems",formulaItems);
        $.each(formulaItems, function (i, val) {
            let inputVal = '';
            inputFormula = MATHJS.evaluateAgainstAllParameterItemReadings(inputFormula, averageString, averageCount, val);
        });
        try {
            let trimmedFormula = inputFormula.trim();
            if (/^(\d+(\.\d+)?)(;\d+(\.\d+)?)*$/.test(trimmedFormula)) {
                return inputFormula;
            }
            inputFormula = inputFormula.replaceAll(';', '');
            if(inputFormula.indexOf('AVG(') >= 0 && averageString) {
                inputCalcVal = math.mean(averageString);
            } else if(inputFormula.indexOf('MIN(') >= 0 && averageString) {
                inputCalcVal = math.min(averageString);
            } else if(inputFormula.indexOf('MAX(') >= 0 && averageString) {
                inputCalcVal = math.max(averageString);
            } else if(inputFormula.indexOf('SUM(') >= 0 && averageString) {
                inputCalcVal = math.sum(averageString);
            } else {
                inputCalcVal = math.evaluate(inputFormula);
            }
            if (inputCalcVal) {
                let decimalValue = 2;
                if(numberOfDecimals) { 
                    decimalValue = Number(numberOfDecimals);
                }
                return inputCalcVal.toFixed(decimalValue);
            }
        } catch (e) { console.info(e); }
    },
    evaluateAgainstAllParameterItemReadings: function(inputFormula, averageString, averageCount, evalFormulaItemNumber) {
        console.log("averageString", averageString);

        $.each(allParameterItemReadings, function (x, reading) {
            if (reading.labParameterItem.number === evalFormulaItemNumber) {
                console.log(reading);
                console.info('-->Other Parameter Item Found: ', reading.value);
                inputFormula = inputFormula.replaceAll('{' + evalFormulaItemNumber + '}', reading.value);
                if (reading.value.indexOf(';') >= 0) {
                    let readingArray = reading.value.split(';');
                    console.log("readingArray", readingArray);
                    for (let i = 0; i < readingArray.length; i++) {
                        averageString.push(readingArray[i]);
                    }
                } else {
                    if(reading.value != ''){
                        averageString.push(reading.value.trim());
                    }
                }
                averageCount++;
            }
        });
        return inputFormula;
    },
    evalOneToManyParameterFormula: function(formula, inputFormulaArray, averageString, formulaTargetfield, sampleId, index) {
        console.info('-->formula: ', formula);
        console.info('-->inputFormulaArray: ', inputFormulaArray);
        try {
            let inputCalcVal = 0.00, inputCalcArray = [];
            if(formula.indexOf('AVG(') >= 0 && averageString) {
                if(averageString.length > 1) {
                    inputCalcVal = math.mean(averageString);
                } else {
                    inputCalcVal = Number(averageString);
                }
            } else if(formula.indexOf('MIN(') >= 0 && averageString) {
                inputCalcVal = math.min(averageString);
            } else if(formula.indexOf('MAX(') >= 0 && averageString) {
                inputCalcVal = math.max(averageString);
            } else if(formula.indexOf('SUM(') >= 0 && averageString) {
                inputCalcVal = math.sum(averageString);
            } else if(formula.indexOf('CUM(') >= 0 && averageString) {
                inputCalcVal = math.cumsum(averageString);
            } else if(inputFormulaArray && inputFormulaArray.length > 1) {
                $.each(inputFormulaArray, function (z, ele3) {
                    let calcVal = math.evaluate(ele3);
                    inputCalcArray.push(calcVal);
                });
            } else {
                inputCalcVal = math.evaluate(formula);
                console.info('-->inputCalcVal: ', inputCalcVal);
            }
            var targetEleArray = '';
            if(sampleId) {
                targetEleArray = $('td[name="' + formulaTargetfield + '"][aria-details="' + sampleId + '"]').find('input');
            } else {
                targetEleArray = $('td[name="' + formulaTargetfield + '"]').find('input');
            }
            if (inputCalcVal) {
                if(targetEleArray && targetEleArray.length > 1) {
                    if(sampleId) {
                        $('td[name="' + formulaTargetfield + '"][aria-details="' + sampleId + '"]').find('input[aria-description="' + index + '"]').val(inputCalcVal.toFixed(2));
                    } else {
                        $('td[name="' + formulaTargetfield + '"]').find('input[aria-description="' + index + '"]').val(inputCalcVal.toFixed(2));
                    }
                } else {
                    if(sampleId) {
                        $('td[name="' + formulaTargetfield + '"][aria-details="' + sampleId + '"]').find('input').val(inputCalcVal.toFixed(2));
                    } else {
                        $('td[name="' + formulaTargetfield + '"]').find('input').val(inputCalcVal.toFixed(2));
                    }
                }
            }
            if (inputCalcArray) {
                $.each(inputCalcArray, function (z, ele3) {
                    if (targetEleArray && targetEleArray.length > 1) {
                        if (sampleId) {
                            $('td[name="' + formulaTargetfield + '"][aria-details="' + sampleId + '"]').find('input[aria-description="' + z + '"]').val(ele3.toFixed(2));
                        } else {
                            $('td[name="' + formulaTargetfield + '"]').find('input[aria-description="' + z + '"]').val(ele3.toFixed(2));
                        }
                    }
                });
            }
        } catch (e) { console.debug(e); }
    }
}
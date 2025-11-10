var currentRequestId = '';
var currentRequestReferenceId = '';
var currentRequestItemId = '';
var currentParameterId = '';
var currentSampleRequest = {};
var currentRequestLineItems = [];
var serviceParamList = [];
var srList = [];
var layoutFields = [];
var currentRequestData = [];
var equipmentList = [];
var currentParameterItemList = [], allParameterItemList = [], allParameterItemReadings = [];
var evaluationSheet = [];
var currentReplace = '';

$('#allServiceRequestTable').empty();
var innerHtml = '';
$.each(recordList, function(i,val){
    innerHtml += '<tr>'+
        '<td class="itemNum"><a href="javascript:void(0);" class="selectRequestBtn" id="'+ val.id +'">' + val.referenceNumber +'</a></td>'+
        '<td>' + JSUTIL.getDate(val.receivedDate) +'</td>'+
        '<td>' + val.sampleType +'</td><td>';
        if (val.requestStatus === 'QC' || val.requestStatus === 'QC Planning' || val.requestStatus === 'QC Analysis'){
            innerHtml += '<span class="label label-success" style="margin-left: 10px;">' + val.requestStatus + '</span>';
        }
        '<td>'+ 
    '</tr>';
});
$('#allServiceRequestTable').append(innerHtml);

// JSUTIL.callAJAXGet(JSUTIL.getUrl('/lb/sampletypes/lookup'), callbackForSampleType);
$(document).ready(function(){
    var url = new URL(window.location.href);
    var id = url.searchParams.get('id'); 
    if (id) {
        setTimeout(function () {
            var btn = $('#allServiceRequestTable .selectRequestBtn[id="' + id + '"]');
            if (btn.length) {
                btn.trigger('click');
            } else {
                console.warn("Button with id " + id + " not found.");
            }
        }, 200);;
    }
    JSUTIL.reinitializeDataTable();
});
function getParameterItemsCallback(response) {
    let dependsOnSet = new Set();
    $('#rawDataSheetInputContainer').empty();
    currentParameterItemList = response;
    console.log(response);
    let innerHtml = '', rawDataReadings = 0;
    $.each(currentRequestLineItems, function (i, val) {
        if (val.parameterId === currentParameterId) {
            rawDataReadings = val.rawDataReadings;
        }
    });
    if (response && response.length > 0) {
        $.each(response, function (i, val) {
            console.log(val);
            if(val.appliesTo === "Lab Data Sheet"){
                let currentRawDataReadings = 0;
                currentRawDataReadings = val.numberOfReadings || rawDataReadings;
                let currentFormulaValue = null;
                if(val.formula) {
                    currentFormulaValue = MATHJS.calculateFormulaOnLoad(val.formula, val.numberOfReadings);
                }
                if (val.dependsOn) {
                    dependsOnSet.add(val.dependsOn);
                }
                let displayStyle = val.dependsOn ? 'display: none;' : '';
                innerHtml += `<div class="col-sm-12 rawDataParameterItem" name="${val.number}" aria-details="${val.dependsOn}" style="display: flex; ${displayStyle}">
                                <div class="form-group" style="padding-right: 10px;">
                                    <label>${val.name}</label>
                                </div>`;
                if (currentFormulaValue) {
                    currentFormulaValue = currentFormulaValue.split(';')
                } 
                for (let j = 0; j < currentRawDataReadings; j++) {
                    if (val.type === 'Formula') {
                        if (currentFormulaValue) {
                            innerHtml += '<div class="form-group" style="padding-right: 10px;"><input type="text" aria-description="' + j + '" name="' + val.number + '" value="' + currentFormulaValue[j] + '" class="form-control rawDataInput rawDataInputCalc" style="border-bottom: 1px solid #333;padding:0px;margin-top:-7px;" readonly></div>';
                        } else {
                            innerHtml += '<div class="form-group" style="padding-right: 10px;"><input type="text" aria-description="' + j + '" name="' + val.number + '" class="form-control rawDataInput rawDataInputCalc" style="border-bottom: 1px solid #333;padding:0px;margin-top:-7px;" readonly></div>';
                        }
                    } else if (val.options) {
                        let options = val.options.split(';').map(opt => `<option value="${opt}">${opt}</option>`).join('');
                        console.log('options', options)
                        innerHtml += `<div class="form-group" style="padding-right: 10px; min-width: 200px;">
                                        <select aria-description="${j}" name="${val.number}" aria-details="${val.dependsOn}" class="select2-dropdown form-control rawDataInput rawDataInputEntry" style="border: 4px solid border-bottom: 1px solid #333;padding:0px; ${displayStyle};margin-top:-7px;">
                                            <option value="">--none--</option>
                                            ${options}
                                        </select>
                                    </div>`;
                    } else if (val.resultType === 'Text Area') {
                        innerHtml += `<div class="form-group" style="padding-right: 10px;">
                                        <textarea aria-description="${j}" name="${val.number}" aria-details="${val.dependsOn}" class="form-control rawDataInput rawDataInputEntry" style="border: 1px solid #333; ${displayStyle};padding:0px;"></textarea>
                                    </div>`;
                    } else if (val.resultType === 'Date & Time') {
                        innerHtml += `<div class="form-group" style="padding-right: 10px;">
                                        <input type="text" aria-description="${j}" name="${val.number}" aria-details="${val.dependsOn}" class="form-control rawDataInput rawDataInputEntry datetimepicker" style="border-bottom: 1px solid #333;padding:0px; margin-top:-7px;${displayStyle}">                                 
                                    </div>`;
                    } else {
                        innerHtml += `<div class="form-group" style="padding-right: 10px;">
                                        <input type="text" aria-description="${j}" name="${val.number}" aria-details="${val.dependsOn}" class="form-control rawDataInput rawDataInputEntry" style="border-bottom: 1px solid #333; ${displayStyle};padding:0px;margin-top:-7px;">
                                    </div>`;
                    } 
                }
                innerHtml += `</div>`;
            }
        });
    }
    $('#rawDataSheetInputContainer').append(innerHtml); 
    $('#rawDataSheetPanel').show();
    $('#editQualityControlPanel').hide();
    initializeSelect2();
    JSUTIL.reinitializeInputTypes();
    $('#rawDataSheetInputContainer').on('change', '.rawDataInput', function () {
        let selectedValue = $(this).val();
        let currentParameterNumber = $(this).attr('name');
        let indexNum = Number($(this).attr('aria-description'));
        console.log("Current Parameter:", currentParameterNumber);
        console.log("Selected Value:", selectedValue);
        checkDependentParameters(response, currentParameterNumber, selectedValue);
        populateFormulae(currentParameterNumber, indexNum, selectedValue)
    });
  setTimeout(() => {
    const triggered = new Set();
    $('.rawDataInput').each(function () {
        const param = $(this).attr('name');
        if (!triggered.has(param)) {
            $(this).trigger('change');
            triggered.add(param);
        }
    });
}, 0);  

    var getUrl2 = ('/lb/testing/raw_data_readings?id=' + currentRequestItemId + '&parameterId=' + currentParameterId);
    JSUTIL.callAJAXGet(getUrl2, getParameterItemReadingsCallback);
}
// function calculateFormulaOnLoad (inputFormula, numberOfDecimals) {
//     let formulaItems = [], regEx = /{([^}]+)}/g, text = '';
//     let averageString = [];
//     let averageCount = 0;
//     if(!numberOfDecimals) {
//         numberOfDecimals = 2;
//     }
//     while(text = regEx.exec(inputFormula)) {
//         formulaItems.push(text[1]);
//     }
//     console.log("formulaItems",formulaItems);
//     $.each(formulaItems, function (i, val) {
//         let inputVal = '';
//         inputFormula = MATHJS.evaluateAgainstAllParameterItemReadings(inputFormula, averageString, averageCount, val);
//     });
//     try {
//         let trimmedFormula = inputFormula.trim();
//         if (/^(\d+(\.\d+)?)(;\d+(\.\d+)?)*$/.test(trimmedFormula)) {
//             return inputFormula;
//         }
//         inputFormula = inputFormula.replaceAll(';', '');
//         if(inputFormula.indexOf('AVG(') >= 0 && averageString) {
//             inputCalcVal = math.mean(averageString);
//         } else if(inputFormula.indexOf('MIN(') >= 0 && averageString) {
//             inputCalcVal = math.min(averageString);
//         } else if(inputFormula.indexOf('MAX(') >= 0 && averageString) {
//             inputCalcVal = math.max(averageString);
//         } else if(inputFormula.indexOf('SUM(') >= 0 && averageString) {
//             inputCalcVal = math.sum(averageString);
//         } else {
//             inputCalcVal = math.evaluate(inputFormula);
//         }
//         if (inputCalcVal) {
//             let decimalValue = 2;
//             if(numberOfDecimals) { 
//                 decimalValue = Number(numberOfDecimals);
//             }
//             return inputCalcVal.toFixed(decimalValue);
//         }
//     } catch (e) { console.info(e); }
// }
function checkDependentParameters(response, parentNumber, selectedValue) {
    console.log("parentNumber", parentNumber)
    $.each(response, function (i, val) {
        if (val.dependsOn === parentNumber) {
            let dependentDiv = $('.rawDataParameterItem[name="' + val.number + '"]');
            let inputElements = $('.rawDataInputEntry[name="' + val.number + '"]');
            let selectDropdown = $(`.select2-dropdown[name="${val.number}"]`).closest('.form-group');

            if (selectedValue === val.dependsOnValue) {
                dependentDiv.css('display', 'flex');
                inputElements.show();
                selectDropdown.show();
                $('.rawDataInput[name="' + val.number + '"]').off('change').on('change', function () {
                    let nextSelectedValue = $(this).val();
                    checkDependentParameters(response, val.number, nextSelectedValue);
                });
            } else {
                dependentDiv.css('display', 'none');
                inputElements.hide().val('');
                selectDropdown.hide().find('select').val('').trigger('change');
                checkDependentParameters(response, val.number, '');
            }
        }
    });
}

function initializeSelect2() {
    $('.select2-dropdown').select2({
        placeholder: "--none--",
        allowClear: false,
        width: '20%'
    });
}
function populateFormulae(fieldUniqueName, index, currentVal) {
    let rawDataReadings = 0;
    $.each(currentRequestLineItems, function (i, val) {
        if(val.parameterId === currentParameterId) {
            rawDataReadings = val.rawDataReadings;
        }
    });
    $.each(currentParameterItemList, function (i, val) {
        if (val.formula && val.formula.indexOf(fieldUniqueName) >= 0) {
            console.info('-->Level 1', val.formula);
        
            if(!val.numberOfReadings && rawDataReadings) {
                console.log('if1');
                val.numberOfReadings = rawDataReadings;
            }
            if(val.numberOfReadings && val.numberOfReadings > 1) {
                console.log('if2');
                MATHJS.recalculateFormulaMultiple(val.formula, val.number, val.testResult, val.numberOfDecimals, index);
            } else {
                console.log('else2');
                console.log("numberOfReadings", val.numberOfReadings);
                MATHJS.recalculateFormula(val.formula, val.number, val.testResult, val.numberOfDecimals);
            }
            $.each(currentParameterItemList, function (j, val2) {
                if (val2.formula.indexOf(val.number) >= 0) { //&& ((val.numberOfReadings && val.numberOfReadings === 1) || !val.numberOfReadings)) {
                    console.info('-->Level 2', val2.formula);
                    MATHJS.recalculateFormula(val2.formula, val2.number, val2.testResult, val.numberOfDecimals);
                    $.each(currentParameterItemList, function (k, val3) {
                        if (val3.formula.indexOf(val2.number) >= 0) {
                            console.info('-->Level 3', val3.formula);
                            MATHJS.recalculateFormula(val3.formula, val3.number, val3.testResult, val2.numberOfDecimals);
                            $.each(allParameterItemList, function (l, val4) {
                                if (val4.formula.indexOf(val3.number) >= 0) {
                                    console.info('-->Level 4', val4.formula);
                                    MATHJS.recalculateFormula(val4.formula, val4.number, val4.testResult, val3.numberOfDecimals);
                                }
                            });
                        }
                    });
                }
            });
        } else if(val.testResult && val.number && val.number.indexOf(fieldUniqueName) >= 0) {
            MATHJS.populateTestResult(currentRequestItemId, currentVal, val.numberOfDecimals);
        }
    });
}

function getParameterItemReadingsCallback(response) {
    console.log("getParameterItemReadingsCallback", response);
    $.each(response, function (x, reading) {
        let options = reading.labParameterItem.options;
        if (options && options.length > 0) {
            let selectFields = $('.select2-dropdown[name="' + reading.labParameterItem.number + '"]');
            if (selectFields.length > 0) {
                if (reading.value.indexOf(';') >= 0) {
                    let valuesArray = reading.value.split(';');
                    console.info('-->valuesArray: ', valuesArray);
                    selectFields.each(function (i, val) {
                        if (valuesArray && i < valuesArray.length) {
                            $(this).val(valuesArray[i]).trigger('change');
                        }
                    });
                } else {
                    selectFields.val(reading.value).trigger('change');
                }
            }
        } else {
            if (reading.labParameterItem.type === 'Entry') {
                console.info('-->1 ', reading.value);
                if (reading.value.indexOf(';') >= 0) {
                    let valuesArray = reading.value.split(';');
                    console.info('-->valuesArray: ', valuesArray);
                    $('.rawDataInputEntry[name="' + reading.labParameterItem.number + '"]').each(function (i, val) {
                        if (valuesArray && i < valuesArray.length) {
                            $(this).val(valuesArray[i]).trigger('change');
                        }
                    });
                } else {
                    $('.rawDataInputEntry[name="' + reading.labParameterItem.number + '"]').val(reading.value).trigger('change');
                }
            } else if (reading.labParameterItem.type === 'Formula' && reading.labParameterItem.numberOfReadings > 1) {
                console.info('-->2 ', reading.value);
                let valuesArray = reading.value.split(';');
                console.info(valuesArray);
                $('.rawDataInputCalc[name="' + reading.labParameterItem.number + '"]').each(function (i, val) {
                    if (valuesArray && i < valuesArray.length) {
                        console.info(valuesArray[i]);
                        $(this).val(valuesArray[i]).trigger('change');
                    }
                });
            } else {
                console.info('-->3 ', reading.value);
                reading.value = reading.value.replaceAll(';', '');
                let currentVal = $('.rawDataInputCalc[name="' + reading.labParameterItem.number + '"]').val();
                console.info('==>currentVal: ', currentVal);
                console.info('==>reading.value: ', reading.value);
                if (reading.value && !currentVal) {
                    console.info('==>currentVal: ', reading.labParameterItem.number);
                    $('.rawDataInputCalc[name="' + reading.labParameterItem.number + '"]').val(reading.value).trigger('change');
                }
                $('.rawDataInputCalc[name="' + reading.labParameterItem.number + '"]').attr('id', reading.id);
            }
        }
    });
    setTimeout(() => {
        $('.select2-dropdown').select2();
    });
}
function saveRawData() {
    let requestObj = {};
    requestObj['id'] = currentRequestId;
    requestObj['lineItemList'] = [];
    $.each(currentRequestLineItems, function(i, val) {
        let lineItem = {};
        lineItem['id'] = val.id;
        lineItem['testResult'] = $('#requestLnItem_' + val.id + '_TestResult').val();
        lineItem['readings'] = [];
        if(val.id === currentRequestItemId) {
            $('.rawDataParameterItem').each(function () {
                let reading = {};
                reading['id'] = '';     
                reading['parameterItem'] = $(this).attr('name');
                reading['value'] = '';
                $('.rawDataInput[name="' + reading['parameterItem'] + '"]').each(function () {
                    reading['value'] += $(this).val() + ';';
                });
                console.info(reading['value']);
                if(reading['value'].substring(reading['value'].length-1, reading['value'].length) === ';') {
                    reading['value'] = reading['value'].substring(0, reading['value'].length-1);
                }
                lineItem['readings'].push(reading);
            });
        }
        requestObj['lineItemList'].push(lineItem);
    });
    console.info(requestObj);
    var postUrl = ('/lb/testing/save_raw_data');
    JSUTIL.callAJAXPost(postUrl, JSON.stringify(requestObj), saveRawDataCallback);
}
function saveRawDataCallback(response) {
    JSUTIL.stopSpinner();
    $('#rawDataSheetPanel').hide();
    $('#editQualityControlPanel').show();
    var getUrl3 = ('/lb/testing/all_raw_data_readings?id=' + currentRequestId);
    JSUTIL.callAJAXGet(getUrl3, getAllParameterItemReadingsCallback);
}
function getSearchAutoCompleteCallback(response, index) {
    let hiddenInput = $('.selectSearchAutocomplete_' + index);
    let textInput = $('.selectEquipmentId_' + index);

    textInput.typeahead({
        source: response,
        updater: function(selection) {
            hiddenInput.val(selection.id); 
            textInput.typeahead('val', ''); 
            return selection.name; 
        }
    });

    textInput.typeahead().data('typeahead').source = response; 
}
function getAllParameterItemReadingsCallback(response) {
    console.info('-->allParameterItemReadings');
    console.info(response);
    allParameterItemReadings = response;
}

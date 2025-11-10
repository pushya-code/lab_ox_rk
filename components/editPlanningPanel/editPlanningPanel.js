$(document).ready(function(){
    console.log(1234)
    $('.showAllRequestsOnCancel').on('click', function() {
        $('#sampleSelectionForParameters').val('');
        $('#sampleSelectionForParameters').parent().find('.select2-selection__rendered').text('--none--');
        $('#allParametersTable').hide();
        $('#newRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#allRequestPanel').show();
    });
    $('#printSampleMemoBtn').on('click', function(){
        JSUTIL.openInNewTab('/lb/print_report?id=' + currentRequestId +'&reportId=x&type=memo');
    })
    $('#rejectTestingBtn').on('click', function() {
        MODALUTIL.confirmationModal('Reject Confirmation', '', 'This will send request back to Admin from QC. Proceed?', rejectConfirmCallback);
    });
    $('#allocateBtn').on('click', function() {
        $('#analystFilterSelection').empty();
        var innerHtml = '<option value="">--none--</option>';
        $.each(analystList, function(i,val){
            innerHtml += '<option value="' + val.id + '">' + val.name + '</option>';
        })
        $('#analystFilterSelection').append(innerHtml);
        $('#allocationModal').modal('show'); 
    });
    $('#updateTestingBtn').on('click', function () {
        saveTestResults(false);
    });
    $('#complTestingBtn').on('click', function() {
        let hasIncompleteAllocations = false;
        $('.analystUseSelect').each(function () {
            if(!$(this).val()) {
                hasIncompleteAllocations = true;
            }
        });
        if(hasIncompleteAllocations) {
            JSUTIL.buildErrorModal('Please allocate all parameters.');
        } else {
            saveTestResults(true);
        }
    });
    $('#recallBtn').on('click', function() {
        MODALUTIL.confirmationModal('Recall Confirmation', '', 'This will bring request back to Planning from Analysis. Proceed?', recallConfirmCallback);
    });
$('#sampleSelectionForParameters').on('change', function(){
    // Save current selections before switching
    saveCurrentAnalystSelections();
    
    var innerHtml = '';
    var selectedSampleId = $(this).val();
    $('#allParametersTableBody').empty();
    
    // Build table rows for currentRequestItemList
    $.each(currentRequestItemList, function(i, val){
        if(selectedSampleId === val.sampleId){
            innerHtml += '<tr>';
            if(val.parameter){
                innerHtml += '<td>' + val.parameter.name + '<br>Test Method: ';
                if(val.labTestMethod && val.labTestMethod != "" && val.labTestMethod.name){
                    innerHtml += val.labTestMethod.name;
                } else{
                    if(val.testMethod != ""){
                        innerHtml += val.testMethod;
                    }
                }
                innerHtml += '</td>'; 
            }else{
                innerHtml += '<td>'+ val.description + '<br>Test Method: ';
                if(val.labTestMethod && val.labTestMethod != "" && val.labTestMethod.name){
                    innerHtml += val.labTestMethod.name;
                } else{
                    if(val.testMethod != ""){
                        innerHtml += val.testMethod;
                    }
                }
                innerHtml += '</td>'; 
            }
            innerHtml += '<td>' + (val.parameter ? val.parameter.specification : '') + '</td>' +
            '<td><select class="select2 form-control equipmentUseSelect" id="requestLnItem_' + val.id + '_Eqpmt" multiple></select></td>' +
            '<td><select class="select2 form-control analystUseSelect" id="requestLnItem_' + val.id + '_Analyst"></select></td>' +
            '</tr>';
        }
    });
    
    // Build table rows for currentFieldData
    $.each(currentFieldData, function(i, val){
        if(val && val.requestItems) {
            $.each(val.requestItems, function(i, val2){
                if(selectedSampleId === val2.sampleId){
                    if(val2.parameter && val2.parameter.type === "Lab And Field"){
                        innerHtml += '<tr>' +
                            '<td>' + val2.parameter.name + '<br>Test Method: ';
                        if(val2.labTestMethod && val2.labTestMethod != "" && val2.labTestMethod.name){
                            innerHtml += val2.labTestMethod.name;
                        } else{
                            if(val2.testMethod != ""){
                                innerHtml += val2.testMethod;
                            }
                        }
                        innerHtml += '</td>' +
                            '<td>' + (val2.parameter ? val2.parameter.specification : '') + '</td>' +
                            '<td><select class="select2 form-control equipmentUseSelect" id="requestLnItem_' + val2.id + '_Eqpmt" multiple></select></td>' +
                            '<td><select class="select2 form-control analystUseSelect" id="requestLnItem_' + val2.id + '_Analyst"></select></td>' +
                            '</tr>';
                    }
                }
            });
        }
    });
    
    // Add the HTML to the table
    $('#allParametersTableBody').html(innerHtml);
    
    // Destroy existing Select2 instances
    $('.select2').each(function() {
        if ($(this).hasClass('select2-hidden-accessible')) {
            $(this).select2('destroy');
        }
    });
    
    // Add equipment options
    var equipmentOptions = '<option value="">--none--</option>';
    $.each(equipmentList, function(i, val) {
        if(val && val.id && val.name) {
            equipmentOptions += '<option value="' + val.id + '">' + val.name + '</option>';
        }
    });
    $(".equipmentUseSelect").html(equipmentOptions);
    
    // Add analyst options
    var analystOptions = '<option value="">--none--</option>';
    $.each(analystList, function(i, val) {
        if(val && val.id && val.name) {
            analystOptions += '<option value="' + val.id + '">' + val.name + '</option>';
        }
    });
    $(".analystUseSelect").html(analystOptions);
    
    // Initialize Select2 (keeping original initialization)
    $(".select2").select2();
    
    // Set values after a short delay to ensure DOM is ready
    setTimeout(function() {
        // Set equipment and analyst selections for currentRequestItemList
        $.each(currentRequestItemList, function(i, val) {
            if(val && val.sampleId === selectedSampleId){
                // Handle equipment selection
                if (val.equipments && val.equipments != '') {
                    if (typeof setSelect2MultiValuesSimple === 'function') {
                        setSelect2MultiValuesSimple(val.equipments, '#requestLnItem_' + val.id + '_Eqpmt');
                    }
                } else if(val.parameter && val.parameter.equipments && val.parameter.equipments != ''){
                    if (typeof setSelect2MultiValuesSimple === 'function') {
                        setSelect2MultiValuesSimple(val.parameter.equipments, '#requestLnItem_' + val.id + '_Eqpmt');
                    }
                }
                
                // Handle analyst selection
                var analyst = getAnalystForItem(val, selectedSampleId);
                setAnalystSelect2Value('requestLnItem_' + val.id + '_Analyst', analyst.id, analyst.name);
            }
        });

        // Set equipment and analyst selections for currentFieldData
        $.each(currentFieldData, function(i, val){
            if(val && val.requestItems) {
                $.each(val.requestItems, function(i, val2){
                    if(val2 && val2.sampleId === selectedSampleId){
                        if(val2.parameter && val2.parameter.type === "Lab And Field"){
                            // Handle equipment selection
                            if (val2.equipments && val2.equipments != '') {
                                if (typeof setSelect2MultiValuesSimple === 'function') {
                                    setSelect2MultiValuesSimple(val2.equipments, '#requestLnItem_' + val2.id + '_Eqpmt');
                                }
                            } else if(val2.parameter && val2.parameter.equipments && val2.parameter.equipments != ''){
                                if (typeof setSelect2MultiValuesSimple === 'function') {
                                    setSelect2MultiValuesSimple(val2.parameter.equipments, '#requestLnItem_' + val2.id + '_Eqpmt');
                                }
                            }
                            
                            // Handle analyst selection
                            var analyst = getAnalystForItem(val2, selectedSampleId);
                            setAnalystSelect2Value('requestLnItem_' + val2.id + '_Analyst', analyst.id, analyst.name);
                        }
                    }
                });
            }
        });
        
    }, 150); // Increased delay to ensure proper initialization
    
    // Disable controls if not in QC Planning status
    if(currentRequestStatus !== 'QC Planning') {
        setTimeout(function() {
            $('.equipmentUseSelect').prop('disabled', true);
            $('.analystUseSelect').prop('disabled', true);
        }, 200);
    }
    
    // Show/hide table based on selection
    if(selectedSampleId === ''){
        $('#allParametersTable').hide();
    } else{
        $('#allParametersTable').show();   
    }
});

$('#allocateBtn').on('click', function() {
    // Save current selections before opening modal
    saveCurrentAnalystSelections();
    
    $('#analystFilterSelection').empty();
    var innerHtml = '<option value="">--none--</option>';
    $.each(analystList, function(i,val){
        innerHtml += '<option value="' + val.id + '">' + val.name + '</option>';
    });
    $('#analystFilterSelection').html(innerHtml);
    $('#allocationModal').modal('show'); 
});

// Add function to save temporary allocations permanently
function saveTempAllocations() {
    $.each(tempAllocationData, function(sampleId, itemAllocations) {
        $.each(itemAllocations, function(itemId, analystId) {
            // Update currentRequestItemList
            $.each(currentRequestItemList, function(i, val) {
                if (val.id == itemId && val.sampleId === sampleId) {
                    if (val.analyst != '') {
                        val.analyst.id = analystId;
                    } else {
                        val.analyst = { id: analystId };
                    }
                    return false; 
                }
            });
            $.each(currentFieldData, function(i, val) {
                $.each(val.requestItems, function(j, val2) {
                    if (val2.id == itemId && val2.sampleId === sampleId) {
                        if (val2.analyst != '') {
                            val2.analyst.id = analystId;
                        } else {
                            val2.analyst = { id: analystId };
                        }
                        return false; 
                    }
                });
            });
        });
    });

    tempAllocationData = {};
}

function clearTempAllocations() {
    tempAllocationData = {};
}
function saveTestResults(completeAnalysis) {
    applyTempAllocationsToData();
    
    let requestObj = {};
    requestObj['id'] = currentRequestId;
    requestObj['referenceId'] = currentRequestReferenceId;
    requestObj['request'] = {
        analysisStartDate: $('.editRequestInput[name="analysisStartDate"]').val(),
        analysisEndDate: $('.editRequestInput[name="analysisEndDate"]').val(),
        analysisRemarks: $('.editRequestInput[name="analysisRemarks"]').val()
    };
    requestObj['lineItemList'] = [];
    $.each(currentRequestItemList, function(i, val) {
        let lineItem = {};
        lineItem['id'] = val.id;
        let equipments = null;
        if ($('#requestLnItem_' + val.id + '_Eqpmt').length > 0) {
            equipments = $('#requestLnItem_' + val.id + '_Eqpmt').val();
        }
        if(equipments) {
            lineItem['equipmentId'] = equipments.toString();
        }
        let analystId = getAnalystIdForItem(val.id, val.sampleId, val);
        if (analystId) {
            lineItem['analystId'] = analystId.toString();
        }
        requestObj['lineItemList'].push(lineItem);
    });
    
    $.each(currentFieldData, function(i, val) {
        $.each(val.requestItems, function(i, val2){
            if(val2.parameter.type === "Lab And Field"){
                let lineItem = {};
                lineItem['id'] = val2.id;
                let equipments = null;
                if ($('#requestLnItem_' + val2.id + '_Eqpmt').length > 0) {
                    equipments = $('#requestLnItem_' + val2.id + '_Eqpmt').val();
                }
                if(equipments) {
                    lineItem['equipmentId'] = equipments.toString();
                }
                let analystId = getAnalystIdForItem(val2.id, val2.sampleId, val2);
                if (analystId) {
                    lineItem['analystId'] = analystId.toString();
                }
                
                requestObj['lineItemList'].push(lineItem);
            }
        });
    });
    
    console.log('Request Object with temp allocations:', requestObj);
    
    if(completeAnalysis) {
        JSUTIL.callAJAXPost(JSUTIL.getUrl('/lb/planning/save_results'), JSON.stringify(requestObj), function(response) {
            tempAllocationData = {};
            saveTestResultsCallback(response);
        });
    } else{
        JSUTIL.callAJAXPost(JSUTIL.getUrl('/lb/planning/save_results'), JSON.stringify(requestObj), function(response){
            tempAllocationData = {};
            console.log(response);
        });
    }
}
function getAnalystIdForItem(itemId, sampleId, dataObject) {
    if (tempAllocationData[sampleId] && tempAllocationData[sampleId][itemId]) {
        return tempAllocationData[sampleId][itemId];
    }
    if ($('#requestLnItem_' + itemId + '_Analyst').length > 0 && 
        $('#requestLnItem_' + itemId + '_Analyst').hasClass('select2-hidden-accessible')) {
        let domValue = $('#requestLnItem_' + itemId + '_Analyst').val();
        if (domValue) {
            return domValue;
        }
    }
    if (dataObject.analyst) {
        if (dataObject.analyst.id) {
            return dataObject.analyst.id;
        } else {
            return dataObject.analyst;
        }
    }
    
    return null;
}
function applyTempAllocationsToData() {
    $.each(tempAllocationData, function(sampleId, itemAllocations) {
        $.each(itemAllocations, function(itemId, analystId) {
            $.each(currentRequestItemList, function(i, val) {
                if (val.id == itemId && val.sampleId === sampleId) {
                    if (val.analyst && typeof val.analyst === 'object') {
                        val.analyst.id = analystId;
                    } else {
                        val.analyst = { id: analystId };
                    }
                    return false; 
                }
            });
            $.each(currentFieldData, function(i, val) {
                $.each(val.requestItems, function(j, val2) {
                    if (val2.id == itemId && val2.sampleId === sampleId) {
                        if (val2.analyst && typeof val2.analyst === 'object') {
                            val2.analyst.id = analystId;
                        } else {
                            val2.analyst = { id: analystId };
                        }
                        return false; 
                    }
                });
            });
        });
    });
}
    $('#allSamplesTable').on('click', '.deleteSampleSelect', function() {
        currentSampleId = $(this).attr('name');
        elementToRemove = $(this).parent().parent();
        MODALUTIL.deleteConfirmModal(deleteSampleCallback);
    });
});
function rejectConfirmCallback() {
    JSUTIL.startSpinner();
    var postUrl = JSUTIL.getUrl('/lb/planning/reject_sample?id=' + currentRequestId);
    JSUTIL.callAJAXGet(postUrl, rejectSuccessCallback);
}
function rejectSuccessCallback(response) {
    JSUTIL.startSpinner();
    console.log(response);
    location.reload();
}

function saveTestResultsCallback(response) {
    console.log(response);
    var postUrl = JSUTIL.getUrl('/lb/planning/complete?id=' + currentRequestId);
    JSUTIL.callAJAXGet(postUrl, saveTestResultsCompleteCallback);
}
function saveTestResultsCompleteCallback(response){
    console.log(response);
    location.reload();
}
function recallConfirmCallback() {
    JSUTIL.startSpinner();
    var postUrl = JSUTIL.getUrl('/lb/planning/recall_request2?id=' + currentRequestId);
    JSUTIL.callAJAXGet(postUrl, rejectSuccessCallback);
}
function deleteSampleCallback() {
    var postUrl = JSUTIL.getUrl('/data/LabSample/delete?id=' + currentSampleId);
    JSUTIL.callAJAXGet(postUrl, deleteSampleCompleteCallback);
}
function deleteSampleCompleteCallback(response) {
    console.log(response);
    elementToRemove.remove();
}
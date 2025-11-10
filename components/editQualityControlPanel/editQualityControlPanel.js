var btnClicked = "";
$(document).ready(function(){
    $(".select2").select2();
    var multipartFile = '', csvMultipartFile = '';      
    $('#fileInput').on('change', function (e) {
        $('#fileNameText').text(e.target.files[0].name);
        console.log('Selected file name:', e.target.files[0].name);
        console.log('File name text element content:', $('#fileNameText').text());
        var file = e.target.files[0];
        if (!file) return;

        const maxSizeKB = 200; // Target size in KB
        const maxSizeMB = maxSizeKB / 1024; // Convert to MB

        const options = {
            maxSizeMB: maxSizeMB,
            maxWidthOrHeight: 1024,
            useWebWorker: true
        };        console.log(file)
        imageCompression(file, options)
            .then(function(compressedFile) {
                const originalSize = (file.size / 1024).toFixed(2);
                const compressedSize = (compressedFile.size / 1024).toFixed(2);
                console.log('Original size:', originalSize + ' KB');
                console.log('Compressed size:', compressedSize + ' KB');
                
                // Convert compressed Blob to File object with original filename
                multipartFile = new File([compressedFile], file.name, {
                    type: compressedFile.type,
                    lastModified: Date.now()
                });
                
                console.log('Compressed file with name:', multipartFile);
                console.log('File name:', multipartFile.name);
                $('#changeWarningService').hide();  
                $('#processBtn').prop('disabled', false);
            })
            .catch(function(error) {
                console.error('Compression error:', error);
                $('#changeWarningService').show();
                $('#processBtn').prop('disabled', true);
            });
    });
    $('#csvFileInput').on('change', function (e) {
        $('#csvFileNameText').text(e.target.files[0].name);
        csvMultipartFile = e.target.files[0];
    });
    $('.showAllRequestsOnCancel').on('click', function() {
        $('#newRequestPanel').hide();
        $('#editQualityControlPanel').hide();
        $('#allQualityControlPanel').show();
        $('#csvUploadPanel').hide();
        $('#allParametersTable').hide();
        $('#sampleSelectionForParameters').val("").trigger('change');
        var url = new URL(window.location.href);
        if (url.searchParams.has('id')) {
            url.searchParams.delete('id');
            history.replaceState(null, '', url.pathname + url.search);
        }
    });
    $('#rawDataSheetSaveBtn').on('click', function() {
        JSUTIL.startSpinner();
        saveRawData();
    });
    $('#rejectTestingBtn').on('click', function() {
        MODALUTIL.confirmationModal('Reject Confirmation', '', 'This will send request back to Admin from QC. Proceed?', rejectConfirmCallback);
    });
    $('.rawDataSheetCancelBtn').on('click', function() {
        $('#rawDataSheetPanel').hide();
        $('#editQualityControlPanel').show();
    });
    $('#importReadingsBtn').on('click', function() {
        console.info(currentRequestId);
        $('#csvUploadPanel').show();
    });
    $('#processCsvBtn').on('click', function () {
        var formData = new FormData();
        formData.append('File', csvMultipartFile);
        JSUTIL.callAJAXFilePost($('#csvFileForm').attr('action') + '?id=' + currentRequestId, formData, afterCsvImportHandle, null);
    });
    $('#uploadImagesTab').on('click', function() {
        $.each(recordList, function (i, val) {
            if(val.id === Number(currentRequestId)) {
                var postUrl = ('/lb/testing/get_test_images?referenceNumber=' + val.referenceNumber);
                JSUTIL.callAJAXGet(postUrl, uploadImagesTabClickCallback);
            }
        });
    });
    $('#processBtn').on('click', function () {
        $('#loadingError').hide();
        $('#importResults').hide();
        $('#insertedTable').empty();        
        var formData = new FormData();
        formData.append('file', multipartFile);
        
        // Debug FormData contents
        console.log('multipartFile:', multipartFile);
        console.log('multipartFile type:', multipartFile ? multipartFile.constructor.name : 'null/undefined');
        console.log('multipartFile size:', multipartFile ? multipartFile.size : 'N/A');
        
        // Log FormData entries (this will show the actual contents)
        console.log('FormData contents:');
        console.log(formData);
        for (let pair of formData.entries()) {
            console.log(pair[0] + ': ', pair[1]);
        }
        
        $.each(recordList, function (i, val) {
             if (val.id === Number(currentRequestId)) {
                let sampleText = $('.sampleSelectionForParameters option:selected').text().trim();
                let testText = $('.testSelectionForUpload option:selected').text().trim();
                let parameterText = $('.parameterSelectionForUpload').val() ? $('.parameterSelectionForUpload option:selected').text().trim() : '0';
    
                sampleText = (sampleText === "--none--") ? "0" : sampleText;
                testText = (testText === "--none--") ? "0" : testText;
                parameterText = (parameterText === "--none--") ? "0" : parameterText;
    
                let additionalInfo = encodeURIComponent(`${sampleText};${testText};${parameterText}`);
    
                let url = $('#fileForm').attr('action') +
                    '?referenceNumber=' + encodeURIComponent(val.referenceNumber) +
                    '&additionalInfo=' + additionalInfo;
    
                console.log("Uploading file with URL:", url);
    
                JSUTIL.callAJAXFilePost(url, formData, afterImportHandle, null);
            }
        });
        $('#changeWarningService').hide();  
    });
    $('#updateTestingBtn').on('click', function () {
        saveTestResults(false);
    });
    $('#complTestingBtn').on('click', function() {
        btnClicked = "complTestingBtn";
        saveTestResults(true);
    });
    $('#allServiceRequestTable').on('click', '.selectRequestBtn', function() {
        $('.approvalRemarkPanel').hide();
        var currentId = $(this).attr('id');
        currentRequestId = currentId;
        if (window.location.href.indexOf('?id=') === -1) {
            window.history.pushState({}, '', window.location.href + '?id=' + currentId);
        } else {
            var newUrl = window.location.href.replace(/(\?id=)(\d+)/, '$1' + currentId);
            window.history.pushState({}, '', newUrl);
        }
        $.each(recordList, function(i, val) {
            if(currentId.indexOf(val.id) >= 0) {
                console.info(val);
                currentRequestReferenceId = val.referenceNumber;
                currentSampleRequest = val;
                $('#editRequestTitle').text(val.referenceNumber);
                $('.editRequestInput[name="Name"]').val(val.name);
                $('.editRequestInput[name="Description"]').val(val.description);
                $('.editRequestInput[name="Customer.Id"]').val(val.customer.id);
                $('.editRequestInput[name="SampleGivenBy"]').val(val.sampleGivenBy);
                $('.editRequestInput[name="SampleDrawnBy"]').val(val.sampleDrawnBy);
                $('.editRequestInput[name="ReceivedDate"]').val(JSUTIL.getDate(val.receivedDate));
                $('.editRequestInput[name="ReferenceNumber"]').val(val.referenceNumber);
                $('.editRequestInput[name="SampleQuantity"]').val(val.sampleQuantity + ' ' + val.sampleUnit);
                $('.editRequestInput[name="SampleReceivedBy"]').val(val.sampleReceivedBy);
                $('.editRequestInput[name="SampleId"]').val(val.sampleId);
                $('.editRequestInput[name="Description"]').val(val.description);
                $('.editRequestInput[name="SampleUnit"]').val(val.sampleUnit);
                $('.editRequestInput[name="analysisStartDate"]').val(JSUTIL.getDate(val.analysisStartDate));
                $('.editRequestInput[name="analysisEndDate"]').val(JSUTIL.getDate(val.analysisComplDate));
                $('.editRequestInput[name="analysisRemarks"]').val(val.testRemarks);
                $('.editRequestInput[name="witnessedBy"]').val(val.witnessName);
                $('#editRequestId').val(val.id);
                $('#approvalRemarkText').text(val.approvalRemarks);
                if(val.approvalRemarks) { $('.approvalRemarkPanel').show(); }
                if(val.requestStatus === 'Training') { $('#evaluationQuestionsBtn').show(); }
                var postUrl = ('/lb/testing/request?requestId=' + currentId);
                JSUTIL.callAJAXGet(postUrl, callback1, callback2);
                return;
            }
        });
    });
});
function afterImportHandle(response) {
    console.log(response);
     var postUrl = ('/lb/testing/get_test_images?referenceNumber=' + currentRequestReferenceId);
    JSUTIL.callAJAXGet(postUrl, uploadImagesTabClickCallback);
}
function callback1(objList) {
    console.info('-->objList',objList);
    layoutFields = objList.layoutFields;
    currentRequestData = objList.request;
    equipmentList = objList.equipments;
    var innerHtml4 = LAYOUT.buildLayout(layoutFields, 'form', 'editRequestInput', 'layoutRenderer_editForm');
    $('#layoutRenderer_editForm').append(innerHtml4);
    $(".select2").select2();
    JSUTIL.reinitializeInputTypes();
    populateLayoutFields(layoutFields);
    currentReplace = objList.requestObj;
    currentRequestLineItems = objList.requestObj.lineItemList;
    allParameterItemList = objList.labParameterItems;
    $('.editRequestInput[name="analysisStartDate"]').val(JSUTIL.getDate(currentReplace.analysisStartDate));
    $('.editRequestInput[name="analysisEndDate"]').val(JSUTIL.getDate(currentReplace.analysisEndDate));
    $('.editRequestInput[name="analysisRemarks"]').val(currentReplace.analysisRemarks);
    $('.editRequestInput[name="witnessedBy"]').val(currentReplace.witnessedBy);
    $('.approvalRemarksPanel').hide();
    if (currentRequestData.approvalRemarks && currentRequestData.approvalRemarks.trim() !== '') {
        $('#approvalRemarksText').text(currentRequestData.approvalRemarks);
        $('.approvalRemarksPanel').show();
    }
    $("#allParametersTableBody").empty();
    $('#sampleSelectionForParameters').empty();
    $(".sampleSelectionForParameters").empty();
    $('.testSelectionForUpload').empty();
    var innerHtml = '', sampleOptions = '<option value="">--none--</option>', testOptions = '<option value="">--none--</option>', parameterOptions = '<option value="">--select--</option>';
    var currentSampleId = '';
    var testsForUploadArray = [];
    var testParameterMap = {};
    if(!companySetting.includes('no_equipment_selection_analysis')){
        $('#equipmentSelection').show();
    }
    $.each(currentRequestLineItems, function(i, val) {
        let testResultValue = (val.testResult && !isNaN(val.testResult)) ? parseFloat(val.testResult).toFixed(2) : (val.testResult || "");
        if(!testsForUploadArray.includes(val.service)) {
            testOptions += '<option value="' + val.service + '">' + val.service + '</option>';
            testsForUploadArray.push(val.service);
        }
        if (!testParameterMap[val.service]) {
            testParameterMap[val.service] = [];
        }
        if (!testParameterMap[val.service].includes(val.name)) {
            testParameterMap[val.service].push(val.name);
        }
        if(currentSampleId !== val.sampleId) {
            sampleOptions += '<option value="' + val.sampleRecordId + '">' + val.sampleId + '</option>';
            if (val.numberOfReadings && Number(val.numberOfReadings) > 1) {
                innerHtml += '<tr class="hideOnSampleIdSelect sampleId'+ val.sampleRecordId +'" data-sample-id="' + val.sampleRecordId +'">';
                    // '<td>' + val.sampleId + '</td>' ;
                    if(val.parameterNumber){
                        console.log(1)
                        innerHtml += '<td>' + val.name + ' (' + val.parameterNumber + ')' + '<br>Test: ' + val.service + '</td>';
                    }else{
                        console.log(2)
                        innerHtml += '<td>' + val.name + '<br>Test: ' + val.service + '</td>';
                    }
                if(companySetting.includes('modify_specification_in_qc')) {
                    innerHtml += '<td><input type="text" value="' + val.specification + '" name="requestLnItemList[' + i + '].Specification" id="requestLnItem_' + val.id + '_Specification" class="form-control sampleSpecification"></td>';
                } else {
                    innerHtml += '<td>' + val.specification + '</td>';
                }
                innerHtml += '<td>' + val.testMethod + '</td>';
                if(!companySetting.includes('no_equipment_selection_analysis')) {
                    innerHtml +=  '<td><select class="select2 form-control equipmentUseSelect" id="requestLnItem_' + val.id + '_Eqpmt" multiple></select></td>';
                }
                innerHtml += '<td name="' + val.parameterNumber + '" aria-details="' + val.sampleId + '">';
                    let readingValues = [];
                    if (val.readings && val.readings.length > 0) {
                        if (typeof val.readings[0].value === "string") {
                            readingValues = val.readings[0].value.split(';'); 
                        } else {
                            readingValues = val.readings.map(r => r.value);
                        }
                    }
                    for (let k = 0; k < Number(val.numberOfReadings); k++) {
                        let readingId = (val.readings && val.readings[k]) ? val.readings[k].id : '';
                        let readingValue = readingValues[k] || '';
                        
                        innerHtml += `<input type="text" aria-description="${k}" value="${readingValue}" 
                            name="requestLnItem_${val.id}" id="${readingId}" 
                            class="form-control sampleTestResultMultiple requestLnItem_${val.id}_TestResult" 
                            aria-details="${val.id}">`;
                    }
                    innerHtml += '</td>'+
                    '<td>' + val.unit + '</td>' +
                    '<td><input type="text" value="' + val.remarks + '" name="requestLnItemList[' + i + '].TestRemarks" id="requestLnItem_' + val.id + '_TestRemarks" class="form-control sampleRemarks">' +
                    '</td></tr>';
            } else {
                innerHtml += '<tr class="hideOnSampleIdSelect sampleId'+ val.sampleRecordId +'" data-sample-id="' + val.sampleRecordId +'">';
                    // '<td class="requestSampleIdVal">' + val.sampleId + '</td>';
                    if(val.parameterNumber){
                        console.log(1)
                        innerHtml += '<td>' + val.name + ' (' + val.parameterNumber + ')' + '<br>Test: ' + val.service + '</td>';
                    }else{
                        console.log(2)
                        innerHtml += '<td>' + val.name + '<br>Test: ' + val.service + '</td>';
                    }
                if(companySetting.includes('modify_specification_in_qc')) {
                    innerHtml += '<td><input type="text" value="' + val.specification + '" name="requestLnItemList[' + i + '].Specification" id="requestLnItem_' + val.id + '_Specification" class="form-control sampleSpecification"></td>';
                } else {
                    innerHtml += '<td>' + val.specification + '</td>';
                }
                innerHtml += '<td>' + val.testMethod + '</td>';
                if(!companySetting.includes('no_equipment_selection_analysis')) {
                    innerHtml +=  '<td><select class="select2 form-control equipmentUseSelect" id="requestLnItem_' + val.id + '_Eqpmt" multiple></select></td>';
                }
                if (val.numberOfReadings && Number(val.numberOfReadings) > 0) {
                    innerHtml += '<td name="' + val.parameterNumber + '" aria-details="' + val.sampleId + '" style="display: flex;">' +
                        '<input type="text" value="' + testResultValue + '" name="requestLnItemList[' + i + '].TestResult" ' +
                        'id="requestLnItem_' + val.id + '_TestResult" class="form-control sampleTestResult" aria-details="' + val.id + '">' +
                        '<button type="button" class="btn btn-default rawDataSheetBtn" name="' + val.parameterId + '" id="' + val.id + '">' +
                        '<i class="fa fa-calculator"></i></button></td>';
                } else {
                    innerHtml += '<td></td>'; 
                }
                innerHtml += '<td>' + val.unit + '</td>' +
                    '<td><input type="text" value="' + val.remarks + '" name="requestLnItemList[' + i + '].TestRemarks" id="requestLnItem_' + val.id + '_TestRemarks" class="form-control sampleRemarks"></td>' +
                    '</tr>';
            }
        }
        else {
            if (val.numberOfReadings && Number(val.numberOfReadings) > 1) {
                innerHtml += '<tr class="hideOnSampleIdSelect sampleId'+ val.sampleRecordId +'" data-sample-id="' + val.sampleRecordId +'">';
                    // '<td></td>' +
                    if(val.parameterNumber){
                        console.log(1)
                        innerHtml += '<td>' + val.name + ' (' + val.parameterNumber + ')' + '<br>Test: ' + val.service + '</td>';
                    }else{
                        console.log(2)
                        innerHtml += '<td>' + val.name + '<br>Test: ' + val.service + '</td>';
                    }
                if(companySetting.includes('modify_specification_in_qc')) {
                    innerHtml += '<td><input type="text" value="' + val.specification + '" name="requestLnItemList[' + i + '].Specification" id="requestLnItem_' + val.id + '_Specification" class="form-control sampleSpecification"></td>';
                } else {
                    innerHtml += '<td>' + val.specification + '</td>';
                }
                innerHtml += '<td>' + val.testMethod + '</td>';
                if(!companySetting.includes('no_equipment_selection_analysis')) {
                    innerHtml +=  '<td><select class="select2 form-control equipmentUseSelect" id="requestLnItem_' + val.id + '_Eqpmt" multiple></select></td>';
                }
                
                    innerHtml += '<td name="' + val.parameterNumber + '" aria-details="' + val.sampleId + '">';
                    let readingValues = [];
                    
                    if (val.readings && val.readings.length > 0) {
                        if (typeof val.readings[0].value === "string") {
                            readingValues = val.readings[0].value.split(';'); 
                        } else {
                            readingValues = val.readings.map(r => r.value);
                        }
                    }
                
                    for (let k = 0; k < Number(val.numberOfReadings); k++) {
                        let readingId = (val.readings && val.readings[k]) ? val.readings[k].id : '';
                        let readingValue = readingValues[k] || '';
                        
                        innerHtml += `<input type="text" aria-description="${k}" value="${readingValue}" 
                            name="requestLnItem_${val.id}" id="${readingId}" 
                            class="form-control sampleTestResultMultiple requestLnItem_${val.id}_TestResult" 
                            aria-details="${val.id}">`;
                    }
                    innerHtml += '</td>'+
                 '<td>' + val.unit + '</td>' +
                    '<td><input type="text" value="' + val.remarks + '" name="requestLnItemList[' + i + '].TestRemarks" id="requestLnItem_' + val.id + '_TestRemarks" class="form-control sampleRemarks">' +
                    '</td></tr>';
            } else {
                innerHtml += '<tr class="hideOnSampleIdSelect sampleId'+ val.sampleRecordId +'" data-sample-id="' + val.sampleRecordId +'">';
                    // '<td></td>' +
                    if(val.parameterNumber){
                        console.log(1)
                        innerHtml += '<td>' + val.name + ' (' + val.parameterNumber + ')' + '<br>Test: ' + val.service + '</td>';
                    }else{
                        console.log(2)
                        innerHtml += '<td>' + val.name + '<br>Test: ' + val.service + '</td>';
                    }
                    // '<td>' + val.name + ' (' + val.parameterNumber + ')' + '<br>Test: ' + val.service + '</td>';
                if(companySetting.includes('modify_specification_in_qc')) {
                    innerHtml += '<td><input type="text" value="' + val.specification + '" name="requestLnItemList[' + i + '].Specification" id="requestLnItem_' + val.id + '_Specification" class="form-control sampleSpecification"/></td>';
                } else {
                    innerHtml += '<td>' + val.specification + '</td>';
                }
                innerHtml += '<td>' + val.testMethod + '</td>';
                if(!companySetting.includes('no_equipment_selection_analysis')) {
                    innerHtml +=  '<td><select class="select2 form-control equipmentUseSelect" id="requestLnItem_' + val.id + '_Eqpmt" multiple></select></td>';
                }
                if (val.numberOfReadings && Number(val.numberOfReadings) > 0) {
                    innerHtml += '<td name="' + val.parameterNumber + '" aria-details="' + val.sampleId + '" style="display: flex;">' +
                        '<input type="text" value="' + testResultValue + '" name="requestLnItemList[' + i + '].TestResult" ' +
                        'id="requestLnItem_' + val.id + '_TestResult" class="form-control sampleTestResult" aria-details="' + val.id + '">' +
                        '<button type="button" class="btn btn-default rawDataSheetBtn" name="' + val.parameterId + '" id="' + val.id + '">' +
                        '<i class="fa fa-calculator"></i></button></td>';
                } else {
                    innerHtml += '<td></td>'; 
                }
                innerHtml += '<td>' + val.unit + '</td>' +
                    '<td><input type="text" value="' + val.remarks + '" name="requestLnItemList[' + i + '].TestRemarks" id="requestLnItem_' + val.id + '_TestRemarks" class="form-control sampleRemarks"></td>' +
                    '</tr>';
            }
        }
        currentSampleId = val.sampleId;
    });
    $("#allParametersTableBody").append(innerHtml);
    $('#editQualityControlPanel').show();
    $('#allQualityControlPanel').hide();
    $(".sampleSelectionForParameters").append(sampleOptions);
    $("#sampleSelectionForParameters").append(sampleOptions);
    $('.testSelectionForUpload').append(testOptions);
    $('.testSelectionForUpload').change(function () {
        var selectedTest = $(this).val();
        var $parameterDropdown = $('.parameterSelectionForUpload');

        if (selectedTest && testParameterMap[selectedTest]) {
            $.each(testParameterMap[selectedTest], function(index, param) {
                $parameterDropdown.append('<option value="' + param + '">' + param + '</option>');
            });
        }
    });
    $(".select2").select2();
    $(".rawDataSheetBtn").on('click', function () {
        currentParameterId = $(this).attr('name');
        currentRequestItemId = $(this).attr('id');
        var getUrl = ('/lb/services/parameter_items?id=' + currentParameterId);
        JSUTIL.callAJAXGet(getUrl, getParameterItemsCallback);
    });
    $('.sampleTestResult').on('change', function () {
        let currentParameterNumber = $(this).parent().attr('name');
        let currentRequestSampleId = $(this).parent().attr('aria-details');
        MATHJS.calculateParameter(currentParameterNumber, null, currentRequestSampleId);
    });
    $('.sampleTestResultMultiple').on('change', function () {
        let currentParameterNumber = $(this).parent().attr('name') ;
        let currentParameterIndex = $(this).attr('aria-description');
        let currentRequestSampleId = $(this).parent().attr('aria-details');
        console.info(currentRequestSampleId,currentParameterIndex,currentParameterNumber);
        MATHJS.calculateParameter(currentParameterNumber, currentParameterIndex, currentRequestSampleId);
    });
    if(!companySetting.includes('no_equipment_selection_analysis')) {
        var innerHtml2 = '<option value="">--none--</option>';
        $.each(equipmentList, function(i, val) {
            innerHtml2 += '<option value="' + val.id + '">' + val.name + '</option>';
        });
        $(".equipmentUseSelect").append(innerHtml2);
    }
    $('#sampleSelectionForParameters').on('change', function () {
        var currentId = $(this).val();
        if (currentId) {
            $('.hideOnSampleIdSelect').hide();
            $(`.sampleId${currentId}`).show();
            $('#allParametersTable').show();
        } else {
            $('.hideOnSampleIdSelect').show();
            $('#allParametersTable').hide();
        }
        if(!companySetting.includes('no_equipment_selection_analysis')) {
            $.each(currentRequestLineItems, function(i, val) {
                if(val.equipments) {               
                    JSUTIL.setSelect2MultiValues(val.equipments, '#requestLnItem_' + val.id + '_Eqpmt');
                }
            });
        }
    });
    var getUrl3 = ('/lb/testing/all_raw_data_readings?id=' + currentRequestId);
    JSUTIL.callAJAXGet(getUrl3, getAllParameterItemReadingsCallback);
    $('#allParametersTableBody').on('keyup', '.typeahead_3', function() {
        let searchParam = $(this).val();
        let index = $(this).data('index');
        let fieldName = $('input.selectSearchAutocomplete_' + index).attr('name');
        let searchUrl = $('input.selectSearchAutocomplete_' + index).attr('aria-description');
        
    
        if (searchParam.length > 2) {
            var getUrl = ('/' + searchUrl + '?searchParam=' + searchParam);
            JSUTIL.callAJAXGet(getUrl, function(response) { 
                getSearchAutoCompleteCallback(response, index);
            });
        }
        $('input.selectSearchAutocomplete_' + index)
    });
}
function callback2() {}
function populateLayoutFields(layoutFields){
    $.each(layoutFields, function (i, field) {
        let currentFieldVal = currentRequestData[JSUTIL.lowerCaseFirstLetter(field.name)];
        if (!field.type || (field.type.indexOf('Text') >= 0 || field.type.indexOf('Number') >= 0)) {
            $('.editRequestInput[name="' + field.name + '"]').val(currentFieldVal);
        }
        else if (field.type && field.type.indexOf('Date') >= 0 && field.type.indexOf('DateTime') < 0) {
            $('.editRequestInput[name="' + field.name + '"]').val(JSUTIL.getDate(currentFieldVal));
        }
        else if (field.type && field.type.indexOf('DateTime') >= 0) {
            $('.editRequestInput[name="' + field.name + '"]').val(JSUTIL.getDateTime(currentFieldVal));
        }
        else if (field.type && field.type.indexOf('Picklist') >= 0) {
            $('.editRequestInput[name="' + field.name + '"]').select2('val', currentFieldVal);
        }
    });
    JSUTIL.stopSpinner();
}
function uploadImagesTabClickCallback(response) {
    console.log(response);
    $("#allDocumentsTable").empty();
    var innerHtml = '';
    $.each(response, function(i, val) {
        let currentSize = 0;
        let sizeDisplay = '0 KB';
        
        if(val.size) { 
            currentSize = val.size / 1024; // Convert to KB
            
            if(currentSize >= 1024) {
                // Convert to MB if size is >= 1024 KB
                currentSize = currentSize / 1024;
                sizeDisplay = currentSize.toFixed(1) + ' MB';
            } else {
                sizeDisplay = currentSize.toFixed(1) + ' KB';
            }
        }
        
        innerHtml += '<tr>' +
            '<td><button type="button" class="btn btn-danger deleteTrSelect deleteDocumentBtn" name="' + val.id + '"><i class="fa fa-trash "></i></button></td>' +
            '<td>' + val.name + '</td>' +
            '<td>' + val.additionalInfo + '</td>' +
            '<td>' + sizeDisplay + '</td>' +
            '</tr>';
    });
    $("#allDocumentsTable").append(innerHtml);
    $('.deleteDocumentBtn').on('click', function () {
        let currentId = $(this).attr('name');
        console.info(currentId);
        var postUrl = ('/setup/delete_file?id=' + currentId);
        JSUTIL.callAJAXGet(postUrl, deleteTestImageClickCallback);
    });
}
function rejectConfirmCallback() {
    var postUrl = ('/lb/testing/reject_sample?id=' + currentRequestId);
    JSUTIL.callAJAXGet(postUrl, rejectSuccessCallback, callback2);
}
function rejectSuccessCallback() {
    JSUTIL.startSpinner();
    location.reload();
}
function afterCsvImportHandle(response) {
    // console.log(response);
    location.reload();
}
function deleteTestImageClickCallback(response) {
    console.log(response);
    location.reload();
}
function saveTestResults(completeAnalysis) {
    let requestObj = {
        id: currentRequestId,
        referenceId: currentRequestReferenceId,
        analysisStartDate: $('.editRequestInput[name="analysisStartDate"]').val() || '',
        analysisEndDate: $('.editRequestInput[name="analysisEndDate"]').val() || '',
        analysisRemarks: $('.editRequestInput[name="analysisRemarks"]').val() || '',
        witnessedBy: $('.editRequestInput[name="witnessedBy"]').val() || '',
        isTraining: currentSampleRequest.requestStatus === 'Training',
        lineItemList: []
    };
    $.each(currentRequestLineItems, function(i, val) {
        let lineItem = {
            id: val.id,
            equipments: $('#requestLnItem_' + val.id + '_Eqpmt').val()?.toString() || '',
            specification: $('#requestLnItem_' + val.id + '_Specification').val() || '',
            remarks: $('#requestLnItem_' + val.id + '_TestRemarks').val() || '',
            testResult: $('#requestLnItem_' + val.id + '_TestResult').val() || '',
            standardId: $('input[name="Standard.Id"]').val() || '',
            readings: []
        };
        let readingValues = [];
        let readingId = null; 
        $('.sampleTestResultMultiple').each(function () {
            if ($(this).attr('aria-details') === String(val.id)) {
                let readingValue = $(this).val() || '0';
                readingValues.push(readingValue);

                if (!readingId) {
                    readingId = $(this).attr('id') || null;
                }
            }
        });
        if (readingValues.length > 0) {
            let readingObj = { value: readingValues.join(';') };
            if (readingId) {
                readingObj.id = readingId;
            }
            lineItem.readings.push(readingObj);
        }
        requestObj.lineItemList.push(lineItem);
    });
    console.info("Request Payload:", requestObj); 
    if(completeAnalysis) {
        JSUTIL.startSpinner();
        var postUrl = ('/lb/testing/complete_analysis');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(requestObj), saveTestResultsCallback);
    } else {
        JSUTIL.startSpinner();
        var postUrl = ('/lb/testing/save_results');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(requestObj), saveTestResultsCallback);
    }
}
function saveTestResultsCallback(response) {
    console.log(response);
    JSUTIL.callAJAXFormPost('updateRequestForm', callbackSuccessSavedData);
}
function callbackSuccessSavedData(response){
    console.log(response);
    location.reload();
    if(btnClicked === "complTestingBtn"){
        JSUTIL.redirectTo('/app/lab/quality_control2');
    }
}
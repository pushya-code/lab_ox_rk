var docList = [];
$(document).ready(function(){
    $('.showAllRequestsOnCancel').on('click', function() {
        $('#newRequestPanel').hide();
        $('#editReviewPanel').hide();
        $('#allReviewPanel').show();
        $('#allParametersTable').hide();
        $('#sampleSelectionForParameters').val("").trigger('change');
        $('#uploadAnalysisReportBtn').removeClass('disabled');
        $('#eSignAnalysisReportBtn').removeClass('disabled');
        var url = new URL(window.location.href);
        if (url.searchParams.has('id')) {
            url.searchParams.delete('id');
            history.replaceState(null, '', url.pathname + url.search);
        }
    });
    $('#rejectBtn').on('click', function() {
        var approvalObj = {};
        approvalObj['requestId'] = currentRequestId;
        approvalObj['remarks'] = $('#approvalRemarks').val();
        console.log(approvalObj);
        var postUrl = ('/lb/approvals/reject_request');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(approvalObj), rejectRequestsCallback);
    });
    $('#approveBtn').on('click', function() {
        var approvalObj = {};
        approvalObj['requestId'] = currentRequestId;
        approvalObj['remarks'] = $('#approvalRemarks').val();
        approvalObj['request'] = {};
        approvalObj['request']['Id'] = Number(currentRequestId);
        approvalObj['request']['Contact.Id'] = $('#requestContactInput').val();
        $.each(layoutFields, function(i, val) {
            if(val.name.indexOf('Time') >= 0 || val.name.indexOf('DrawnDate') >= 0) {
                approvalObj['request'][JSUTIL.firstLower(val.name)] = JSUTIL.getDatabaseDateTime($('.newRequestFieldInput[name="' + val.name + '"]').val());
            } else if(val.name.indexOf('Date') >= 0) {
                approvalObj['request'][JSUTIL.firstLower(val.name)] = JSUTIL.toDatabaseDate($('.newRequestFieldInput[name="' + val.name + '"]').val());
            } else {
                approvalObj['request'][JSUTIL.firstLower(val.name)] = $('.newRequestFieldInput[name="' + val.name + '"]').val();
            }
        });
        console.log(approvalObj)
        var postUrl = ('/lb/approvals/approve_request');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(approvalObj), approveRequestsCallback);
    });
    $('#newRequestAccountInput').on('change', function() {
        var customerId = $('#newCustomerIdField').val();
        console.log(customerId);
        JSUTIL.startSpinner();
        var postUrl = JSUTIL.getUrl('/sales/customer/contacts?id=' + customerId);
        JSUTIL.callAJAXGet(postUrl, getNewAccountContactsCallback, null);
    });
    $('#printGenerateULRBtn').on('click', function() {
        JSUTIL.startSpinner();
        var postUrl = ('/lb/generate_unique_number?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, callback4, null);
    });
    $('#uploadAndSignReportBtn').on('click', function() {
        $('.eSignUserName').val(employeeName);
        $('.uploadAndSignReportInput[name="refNumber"]').val(currentReferenceNumber);
        $('.uploadAndSignReportInput[name="pageUrl"]').val('/lb/print_report?id=' + currentRequestId +'&reportId=x&type=report');
        $('#uploadAndSignReportPanel').show();
        $('#editReviewPanel').hide();
    });
    $('#eSignAnalysisReportBtn').on('click', function() {
        $('.eSignUserName').val(employeeName);
        $('.eSignReportInput[name="refNumber"]').val(currentReferenceNumber);
        $('.eSignReportInput[name="pageUrl"]').val('/lb/print_report?id=' + currentRequestId +'&reportId=x&type=report');
        $('#eSignReportModal').modal('show');
    });
    $('#uploadAnalysisReportBtn').on('click', function() {
        $('#editReviewPanel').hide();
        $('#uploadPanel').show();
    });
    $('#fileInput').on('change', function (e) {
        $('#fileNameText').text(e.target.files[0].name);
        multipartFile = e.target.files[0];
    });
    $('#processReportUploadBtn').on('click', function () {
        $('#loadingError').hide();
        var formData = new FormData();
        formData.append('File', multipartFile);
        JSUTIL.callAJAXFilePost(JSUTIL.getUrl('/data/upload/analysis_report?referenceNumber=' + currentReferenceNumber +'&additionalInfo=' ), formData, afterSignedReportUploadHandle, null);
    });
    $('.showRequestOnCancel').on('click', function() {
        $('#newReviewPanel').hide();
        $('#editReviewPanel').show();
        $('#allReviewPanel').hide();
    });
    $('#printCalculationSheetBtn').on('click', function() {
        JSUTIL.openInNewTab('/lb/print_report?id=' + currentRequestId +'&reportId=x&type=rds');
    });
    $('#printAnalysisReportBtn').on('click', function() {
        if(currentRecordObj.signedReportUploaded) {
            let latestDoc = docList.reduce((latest, current) => {
                let latestDateTime = new Date(latest.createdDate || latest.CreatedDate);
                let currentDateTime = new Date(current.createdDate || current.CreatedDate);
                return currentDateTime > latestDateTime ? current : latest;
            });
            console.log('Latest document datetime:', latestDoc.createdDate || latestDoc.CreatedDate);
            
            if (latestDoc && latestDoc.url) {
                let latestPath = latestDoc.url;
                console.log('Latest document path:', latestPath);
                
                JSUTIL.callAJAXGet('/onedrive/share?fileId=' + latestPath +'&userEmail='+ employeeEmail, function(response){
                    JSUTIL.callAJAXGet('/onedrive/view/'+ latestPath, function(response2){
                        console.log(response2);
                        
                        // Check if response is successful and contains the PDF URL
                        if (response2.status === "SUCCESS" && response2.data) {
                            // Open the PDF URL in a new tab
                            window.open(response2.data, '_blank');
                        } else {
                            console.error('Failed to get PDF URL:', response2.message || 'Unknown error');
                            alert('Failed to open PDF. Please try again.');
                        }
                    });
                });
            } else {
                console.log('No valid document found');
                alert('No valid document found to display.');
            }
        } else {
            JSUTIL.openInNewTab('/lb/print_report?id=' + currentRequestId +'&reportId=x&type=report');
        }
    });
    $('#updateTestingBtn').on('click', function () {
        JSUTIL.callAJAXFormPost('editReviewForm', callbackSuccessSavedData);
    });
    $('#allServiceRequestTable').on('click', '.selectRequestBtn', function() {
        JSUTIL.startSpinner();
        console.log(1)
        var currentId = $(this).attr('id');
        currentRequestId = currentId;
        if (window.location.href.indexOf('?id=') === -1) {
            window.history.pushState({}, '', window.location.href + '?id=' + currentId);
        } else {
            var newUrl = window.location.href.replace(/(\?id=)(\d+)/, '$1' + currentId);
            window.history.pushState({}, '', newUrl);
        }
        if($(this).is(':checked')) {
            selectedRequests.push(currentId);
        }
        else {
            var tempList = [];
            $.each(selectedRequests, function(i, val) {
                if(val !== currentId) {
                    tempList.push(val);
                }
            });
            selectedRequests = tempList;
        }
        $.each(recordList, function(i, val) {
            if(currentId.indexOf(val.id) >= 0) {
                populateRequestDetails(val);
                return;
            }
        });
        var postUrlDocument = JSUTIL.getUrl('/data/upload/documents?referenceNumber=' + encodeURIComponent(currentReferenceNumber));
        console.log(postUrlDocument);
        JSUTIL.callAJAXGet(postUrlDocument, callbackAfterDocument3);
        $('#allReviewPanel').hide();
        $('#editReviewPanel').show();
    });
});
// function openBase64Pdf(base64Data) {
//     const cleaned = base64Data.replace(/^"|"$/g, '').replace(/\s/g, '');

//     // Convert to a data URL
//     const dataUrl = `data:application/pdf;base64,${cleaned}`;

//     // Use fetch to convert the data URL into a Blob
//     fetch(dataUrl)
//         .then(res => res.blob())
//         .then(blob => {
//             const blobUrl = URL.createObjectURL(blob);
//             window.open(blobUrl, '_blank');
//             setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
//         })
//         .catch(err => {
//             console.error("Failed to open PDF from base64", err);
//         });
// }
function isBase64Valid(str) {
    // Sanitize the Base64 string
    var sanitizedStr = sanitizeBase64String(str);
    
    // Regex to check if the string looks like valid Base64
    var base64Regex = /^[A-Za-z0-9+/=]*$/;

    // Check if the sanitized string matches the Base64 pattern
    if (!base64Regex.test(sanitizedStr)) {
        return false; // If it doesn't match, it's not a valid Base64 string
    }

    // Try decoding the string with `atob()` to check if it's a valid Base64
    try {
        atob(sanitizedStr);
        return true; // If no error, it's a valid Base64 string
    } catch (e) {
        return false; // If an error occurs, it's not valid Base64
    }
}
function sanitizeBase64String(str) {
    // Remove any unwanted characters like newlines or spaces
    var sanitizedStr = str.replace(/\s/g, ''); // Remove any whitespace or newlines
    sanitizedStr = sanitizedStr.replace(/^"|"$/g, ''); // Remove any leading or trailing quotes
    
    // Ensure the string length is a multiple of 4, as Base64 encoding requires it.
    while (sanitizedStr.length % 4 !== 0) {
        sanitizedStr += '='; // Add padding if needed
    }

    return sanitizedStr;
}
function callbackAfterDocument3(response) {
    console.log(response, "doc");
    docList = response;
}
function populateRequestDetails(val) {
    console.log("val", val);
    currentRecordObj = val;
    currentReferenceNumber = val.referenceNumber;
    $('#editRequestTitle').text(val.referenceNumber);
    if (val.ulrNumber) {
        $("#urlDisplay").text("ULR: " + val.ulrNumber + "");
        $('#printGenerateULRBtn').attr('disabled', 'disabled');
    } else {
        $("#urlDisplay").text('');
        $('#printGenerateULRBtn').removeAttr('disabled');
    }
    $('.editRequestInput[name="SampleType"]').val(val.sampleType);
    $('.editRequestInput[name="Customer"]').val(val.customer.name);
    $('.editRequestInput[name="SampleType"]').parent().find('.select2-selection__rendered').text(val.sampleType);
    //$('#requestContactInput').select2('val', val.contact.id);
    //$('#requestContactInput').val(val.contact.id);
    //$('.editRequestInput[name="Contact.Id"]').val(val.contact.id);
    //$('.editRequestInput[name="Contact.Id"]').parent().find('.select2-selection__rendered').text(val.contact.firstName + ' ' + val.contact.lastName);
    if(val.contact){
        $('.editRequestInput[name="Contact"]').parent().attr('data-content', 'Email: ' + val.contact.email + '<br>Phone: ' + val.contact.phone);
        $('.editRequestInput[name="Contact"]').val(val.contact.firstName + ' ' + val.contact.lastName);
    }
    $('.editRequestInput[name="Contact.Phone"]').val(val.contact.firstName + ' ' + val.contact.lastName);
    $('.editRequestInput[name="SampleGivenBy"]').val(val.sampleGivenBy);
    if(val.sampleDrawnBy != '') {
        $('.editRequestInput[name="SampleDrawnBy"]').val(val.sampleDrawnBy);
        $('.editRequestInput[name="SampleDrawnBy"]').parent().find('.select2-selection__rendered').text(val.sampleDrawnBy);
    }
    $('.editRequestInput[name="ReceivedDate"]').val(JSUTIL.getDate(val.receivedDate));
    $('.editRequestInput[name="ReferenceNumber"]').val(val.referenceNumber);
    $('.editRequestInput[name="SampleQuantity"]').val(val.sampleQuantity);
    $('.editRequestInput[name="SampleUnit"]').val(val.sampleUnit);
    $('.editRequestInput[name="SampleUnit"]').parent().find('.select2-selection__rendered').text(val.sampleUnit);
    if(val.hsn != '') {
        $('.editRequestInput[name="Hsn"]').val(val.hsn);
        $('.editRequestInput[name="Hsn"]').parent().find('.select2-selection__rendered').text(val.hsn);
    }
    $('.editRequestInput[name="SampleReceivedBy"]').val(val.sampleReceivedBy);
    $('.editRequestInput[name="SamplingMethod"]').val(val.samplingMethod);
    $('.editRequestInput[name="SamplingCharge"]').val(val.samplingCharge);
    $('.editRequestInput[name="SampleId"]').val(val.sampleId);
    $('.editRequestInput[name="SampleName"]').val(val.sampleName);
    $('.editRequestInput[name="Description"]').val(val.description);
    $('.editRequestInput[name="WitnessedBy"]').val(val.witnessName);
    $('.editRequestInput[name="AnalysisStartDate"]').val(JSUTIL.getDate(val.analysisStartDate));
    $('.editRequestInput[name="AnalysisEndDate"]').val(JSUTIL.getDate(val.analysisComplDate));
    $('.editRequestInput[name="AnalysisRemarks"]').val(val.testRemarks);
    $('.editRequestInput[name="ReportDate"]').val(JSUTIL.getDate(val.reportDate));
    $('#editRequestId').val(val.id);
    $('#eSignedFormRequestId').val(val.id);
    if(val.signedReportUploaded) {
        $('#uploadAnalysisReportBtn').addClass('disabled');
        $('#eSignAnalysisReportBtn').addClass('disabled');
    } else {
        $('#uploadAnalysisReportBtn').removeClass('disabled');
        $('#eSignAnalysisReportBtn').removeClass('disabled');
    }
    if(val.requestStatus === 'Training Review') { $('#evaluationTab').show(); }
    postUrl = JSUTIL.getUrl('/lb/approvals/request_data?requestId=' + currentRequestId)
    JSUTIL.callAJAXGet(postUrl, layoutCallback, null);
    // postUrl = ('/sales/customer/contacts?id=' + val.customer.id);
    // JSUTIL.callAJAXGet(postUrl, getAccountContactsCallback, null);
    postUrl = ('/lb/testing/evaluation_questions?id=' + currentRequestId);
    // JSUTIL.callAJAXGet(postUrl, evalQuestionsCallback);
}
function populateLayoutFields(layoutFields){
    $.each(layoutFields, function (i, field) {
        let currentFieldVal = currentRecordObj[JSUTIL.lowerCaseFirstLetter(field.name)];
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
}
function layoutCallback(objList){
    console.log("ronit",objList);
    layoutFields = objList.layoutFields;
    currentRecordObj = objList.request;
    var innerHtml = LAYOUT.buildLayout(objList.layoutFields, 'form', 'editRequestInput', 'layoutRenderer_editForm');
    $('#layoutRenderer_editForm').append(innerHtml);
    $(".select2").select2();
    JSUTIL.reinitializeInputTypes();
    populateLayoutFields(objList.layoutFields);
    $("#allSamplesTable, #fieldDataTable, #sampleSelectionForParameters, #allParametersTableBody").empty();
    let innerHtml3 = '', innerHtml2 = '', sampleOptions = '<option value="">--select--</option>', sampleSet = new Set();
    
    $.each(objList.requestLnItemList, function (i, val) {
        if (val.labSample.sampleId) { val.sampleId = val.labSample.sampleId; }
        let lineItemHtml = `<td>${val.sampleId}</td>
                            <td>${val.parameter.name}</td>
                             <td>${val.labTestMethod && val.labTestMethod.name ? val.labTestMethod.name : ''}</td>
                            <td>${val.specification}</td>
                            <td id="lineItem${val.id}">${val.testResult ? val.testResult : ''}</td>
                            <td>${val.parameter.unit}</td>
                            <td>${val.price}</td>`;

        if (val.parameter.type && val.parameter.type === 'Field') {
            innerHtml2 += `<tr class="hideOnSampleIdSelect sampleId${val.labSample.id}">${lineItemHtml}</tr>`;
        } else {
            innerHtml3 += `<tr class="hideOnSampleIdSelect sampleId${val.labSample.id}">${lineItemHtml}</tr>`;
        }

        if (val.sampleId && !sampleSet.has(val.sampleId)) {
            sampleSet.add(val.sampleId);
            sampleOptions += `<option value="${val.labSample.id}">${val.sampleId}</option>`;
        }
    });

    if (innerHtml3) {
        $("#allParametersTableBody").append(innerHtml3);
    }
    if (innerHtml2) {
        $("#fieldDataTable").append(innerHtml2);
    }
    $("#sampleSelectionForParameters").append(sampleOptions);
    $('#editRequestPanel').show();
    $('#allRequestPanel').hide();

    $('.deleteParameterSelect').on('click', function () {
        currentRequestItemId = $(this).attr('name');
        MODALUTIL.deleteConfirmModal(deleteSampleRequestItemCallback);
    });

    $('#sampleSelectionForParameters').on('change', function () {
        let currentId = $(this).val();
        $('.hideOnSampleIdSelect').hide();
        if (currentId) {
            $(`.sampleId${currentId}`).show();
            $('#allParametersTable').show();
        } else {
            $('.hideOnSampleIdSelect').show();
            $('#allParametersTable').hide();
        }
    });
    $.each(objList.readingsList, function (i, val) {
        if (val.requestLineItem.testResult) {
            console.info("Skipping line item with testResult: ", val.requestLineItem.testResult);
            return;
        }
        let lineItemId = '#lineItem' + val.requestLineItem.id;
        $(lineItemId).empty();

        if (val.requestLineItem.numberOfReadings === 1) {
            if (val.requestLineItem.testResult) {
                $(lineItemId).append('<div style="border-bottom: 1px solid #ccc; padding: 4px 0;">' + val.requestLineItem.testResult + '</div>');
            }
        } else if (val.requestLineItem.numberOfReadings > 1) {
            if (val.value) {
                let readings = val.value.split(";");
                $.each(readings, function (index, reading) {
                    $(lineItemId).append('<div style="border-bottom: 1px solid #ccc; padding: 4px 0;">' + reading + '</div>');
                });
            }
        }
    });
}
function rejectRequestsCallback(response){
    console.log(response)
    JSUTIL.callAJAXFormPost('editReviewForm',callbackSuccessReviewLayout1);
}
function approveRequestsCallback(response) {
    console.log(response);
    var statusObj = {
        requestStatus: "Awaiting Authorization"
    };
    JSUTIL.callAJAXPost(JSUTIL.getUrl('/data/LabSampleRequest/update/'+ currentRequestId), JSON.stringify(statusObj), function(response){
        console.log(response)
        JSUTIL.callAJAXFormPost('editReviewForm',callbackSuccessReviewLayout);
    });
    
}
function callbackSuccessReviewLayout(response){
    console.log(response);
    location.reload();
}
function callbackSuccessReviewLayout1(response){
    console.log(response);
    JSUTIL.redirectTo('/app/lab/quality_control2');
}
function getNewAccountContactsCallback(objList) {
    console.log(objList);
    var innerHtml = '';
    $("#newRequestContactInput").empty();
    innerHtml += '<option value = "">--none---</option>';
    $.each(objList, function(i, val) {
        innerHtml += '<option value="' + val.id + '">' + val.firstName + ' ' + val.lastName + '</option>';
    });
    $("#newRequestContactInput").append(innerHtml);
}
function afterSignedReportUploadHandle(response) {
    console.log(response);
    var statusObj = {
        signedReportUploaded: true
    }
    JSUTIL.callAJAXPost(JSUTIL.getUrl('/data/LabSampleRequest/update/'+ currentRequestId), JSON.stringify(statusObj), function(){
        location.reload();
    });
}
function callback4(response) {
    if (response && response.ULR) {
        var ulrNumber = response.ULR;
        $("#urlDisplay").text("ULR: " + ulrNumber);
        $('#printGenerateULRBtn').attr('disabled', 'disabled');
    } else {
        console.error("ULR number generation failed");
    }
    JSUTIL.stopSpinner();
}
// Modified function to handle both base64 strings and blobs
function openPdfData(data) {
    let blobUrl;
    
    if (data instanceof Blob) {
        // If data is already a blob, create URL directly
        blobUrl = URL.createObjectURL(data);
    } else {
        // If data is base64 string, convert to blob first
        const cleaned = data.replace(/^"|"$/g, '').replace(/\s/g, '');
        const dataUrl = `data:application/pdf;base64,${cleaned}`;
        
        // Convert to blob
        fetch(dataUrl)
            .then(res => res.blob())
            .then(blob => {
                const blobUrl = URL.createObjectURL(blob);
                window.open(blobUrl, '_blank');
                setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
            })
            .catch(err => {
                console.error("Failed to open PDF from base64", err);
            });
        return; // Exit early for base64 handling
    }
    
    // Open the blob URL in new tab
    window.open(blobUrl, '_blank');
    
    // Clean up the blob URL after a short delay
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

// Your existing callAJAXGetPdf function remains the same
function callAJAXGetPdf(callUrl, onSuccessCallback, onFailureCallback, onSuccessCallbackBody) {
    JSUTIL.startSpinner();
    var token = $("meta[name='_csrf']").attr("content");
    var header = $("meta[name='_csrf_header']").attr("content");
    var headers = {};
    headers[header] = token;
    
    $.ajax({
        url: callUrl,
        type: 'GET',
        headers: headers,
        xhrFields: {
            responseType: 'blob' // Receive binary data
        }
    }).done(function (data) {
        JSUTIL.stopSpinner();
        if(JSUTIL.isFunction(onSuccessCallback)) {
            if(onSuccessCallbackBody) {
                onSuccessCallback(data, onSuccessCallbackBody);
            } else {
                onSuccessCallback(data);
            }
        }
    }).fail(function (jqXHR, textStatus, error) {
        if (jqXHR.status === 0) {
            location.reload();
        }
        console.info(jqXHR.responseText);
        console.log(jqXHR);
        console.log("Post error: " + textStatus);
        console.log("Post error: " + error);
        JSUTIL.stopSpinner();
        if (JSUTIL.isFunction(onFailureCallback)) {
            onFailureCallback();
        }
    });
}
function openPdfData(data) {
    let blobUrl;
    
    if (data instanceof Blob) {
        // If data is already a blob, create URL directly
        blobUrl = URL.createObjectURL(data);
    } else {
        // If data is base64 string, convert to blob first
        const cleaned = data.replace(/^"|"$/g, '').replace(/\s/g, '');
        const dataUrl = `data:application/pdf;base64,${cleaned}`;
        
        // Convert to blob
        fetch(dataUrl)
            .then(res => res.blob())
            .then(blob => {
                const blobUrl = URL.createObjectURL(blob);
                window.open(blobUrl, '_blank');
                setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
            })
            .catch(err => {
                console.error("Failed to open PDF from base64", err);
            });
        return; // Exit early for base64 handling
    }
    
    // Open the blob URL in new tab
    window.open(blobUrl, '_blank');
    
    // Clean up the blob URL after a short delay
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}
function callbackSuccessSavedData(response){
    console.log(response);
    location.reload();
}
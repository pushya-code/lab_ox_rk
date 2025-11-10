var currentRequestId = '';
var currentSampleId = '';
var currentRequestReferenceId = '';
var currentRequestStatus = '';
var sampleTypes = [];
var currentPrintFormatList = [];
var currentSampleList = [];
var currentRequestItemList = [];
var currentFieldData = [];
var equipmentList = [];
var analystList = [];
var currentRequestData = {};
var hasMultipleReadings = false;
var elementToRemove = '';

$('#allServiceRequestTable').empty();
var innerHtml = '';
$.each(recordList, function(i, val){
    innerHtml +=  '<tr>' +
    '<td><div class="checkbox" style="margin-top:0px;margin-bottom:0px;"><input class="selectRequestChkbox" type="checkbox" name="' + val.id + '"><label></label></div></td>' + 
    '<td class="itemNum"><a href="javascript:void(0)" class="selectRequestBtn" id="' + val.id + '">' + val.referenceNumber + '</a></td>' + 
    '<td>' + val.customer.name + '</td>' + 
    '<td>' + JSUTIL.getDate(val.receivedDate) + '</td>' +
    '<td>' + val.sampleType + '</td>' + 
    // '<td>' + val.sampleId + '</td>' + 
    '<td>';
    if(val.requestStatus === 'QC Analysis' || val.requestStatus === 'QC'){
        innerHtml += '<span class="label" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    } else if(val.requestStatus === 'QC Planning'){
        innerHtml += '<span class="label label-success" style="margin-left: 10px;">' + val.requestStatus + '</span>';
    }
    innerHtml += '</td>' +
    '<td>' + val.requestTotal + '</td>' + 
    '</tr>';
});
$('#allServiceRequestTable').append(innerHtml);
JSUTIL.reinitializeDataTable();

$(document).ready(function(){
    $('.select2').select2();
    $('#allServiceRequestTable').on('click', '.selectRequestBtn', function() {
        var currentId = $(this).attr('id');
        currentRequestId = currentId;
        $.each(recordList, function(i, val) {
            if(Number(currentId) === val.id) {
                    var postUrl = JSUTIL.getUrl('/lb/request_data?id=' + currentRequestId);
                    JSUTIL.callAJAXGet(postUrl, populateRequestData);
                return;
            }
        });
        $('#editRequestPanel').show();
        $('#allRequestPanel').hide();
    });
});
function populateRequestData(objList) {
    console.log(objList); 
    currentPrintFormatList = objList.printFormatList;
    currentFieldData = objList.fieldDataList;
    currentRequestItemList = objList.requestLineItems;
    currentSampleList = objList.sampleList;
    currentRequestData = objList.request;
    equipmentList = objList.equipmentList;
    analystList = objList.analystList;
    currentRequestReferenceId = objList.request.referenceNumber;
    currentRequestStatus = objList.request.requestStatus;
    $('#editRequestTitle').text(objList.request.referenceNumber);
    $('.editRequestInput[name="SampleId"]').val(objList.request.sampleId);
    $('.editRequestInput[name="Description"]').val(objList.request.description);
    $('.editRequestInput[name="Customer.Id"]').val(objList.request.customer.name);
    if(objList.request.contact != ''){
        $('.editRequestInput[name="Contact.Id"]').val(objList.request.contact.firstName + ' ' + objList.request.contact.lastName);
    }
    $('.editRequestInput[name="ReceivedDate"]').val(JSUTIL.getDate(objList.request.receivedDate));
    $('.editRequestInput[name="ReferenceNumber"]').val(objList.request.referenceNumber);
    $('.editRequestInput[name="analysisStartDate"]').val(JSUTIL.getDate(objList.request.analysisStartDate));
    $('.editRequestInput[name="analysisEndDate"]').val(JSUTIL.getDate(objList.request.analysisComplDate));
    $('.editRequestInput[name="analysisRemarks"]').val(objList.request.testRemarks);
    $('#editRequestId').val(objList.request.id);
    $('#sampleSelectionForParameters').empty();
    var innerHtml = '<option value="">--none--</option>';
    $.each(objList.sampleList, function(i,val){
        innerHtml += `<option value="${val.sampleId}">${val.sampleId}</option>`
    });
    $('#sampleSelectionForParameters').append(innerHtml);
    $('#allSamplesTable').empty();
    var innerHtml2 = '';
    $.each(objList.sampleList, function(i,val){
        innerHtml2 += '<tr>' +
            '<td><button type="button" class="btn btn-danger deleteTrSelect deleteSampleSelect" name="' + val.id + '"><i class="fa fa-trash "></i></button></td>';
        let productName = '';
        if(val.product) { productName = val.product.name; }
        innerHtml2 += '<td>' + val.sampleId + '</td>' +
            '<td>' + val.type + '</td>' +
            '<td>' + val.quantity + ' ' + val.unit + '</td>' +
            '<td>' + val.drawnBy + '</td>' +
        '</tr>';    
    });
    $("#allSamplesTable").append(innerHtml2);

    if(currentRequestStatus !== 'QC Planning') {
        $('#allocateBtn').hide();
        $('#updateTestingBtn').hide();
        $('#complTestingBtn').hide();
        $('#rejectTestingBtn').hide();
    } else {
        $('#allocateBtn').show();
        $('#updateTestingBtn').show();
        $('#complTestingBtn').show();
        $('#rejectTestingBtn').show();
    }
    if(currentRequestStatus === 'QC Analysis' || currentRequestStatus === 'QC') {
        $('#recallBtn').show();
    } else {
        $('#recallBtn').hide();
    }
}